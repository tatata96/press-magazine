"use server";

import {refresh} from "next/cache";
import {hasLocale} from "next-intl";
import {routing} from "@/i18n/routing";
import {CONSENT_ATTRIBUTE_KEYS, LEGAL_DOCUMENTS_VERSION} from "@/lib/legal/consent";
import {isLegalContentPublishable} from "@/lib/legal/readiness";
import {ShopifyError} from "@/lib/shopify/admin-client";
import {
  addCartLine,
  createCart,
  getCart,
  removeCartLine,
  setCartAttributesForCheckout,
  updateCartLineQuantity,
} from "@/lib/shopify/cart";
import {readCartId, writeCartId} from "@/lib/cookies/cart-cookie";
import {readInvoiceDetails} from "@/lib/cookies/invoice-cookie";
import {findPurchasableVariant, OFFERED_PLAN_IDS} from "@/lib/shopify/plan-products";
import {getCurrentPlanProducts} from "@/lib/shopify/products";
import {parseCheckoutSelection} from "../buyer-details/checkout-selection";
import {buildInvoiceAttributes} from "../buyer-details/invoice-attributes";
import {prepareCheckoutState, readCheckoutInputs} from "./checkout-state";

export type CartActionResult = {ok: true} | {ok: false; error: "invalid" | "failed"};

const VARIANT_ID_PATTERN = /^gid:\/\/shopify\/ProductVariant\/\d+$/;
const CART_LINE_ID_PATTERN = /^gid:\/\/shopify\/CartLine\/[^\s]{1,200}$/;
// Sanity cap on a single line, not a business rule; Shopify enforces real stock limits.
const MAX_LINE_QUANTITY = 99;

// Server Actions are public endpoints, so every argument is validated again here.
function isValidQuantity(quantity: unknown): quantity is number {
  return (
    typeof quantity === "number" &&
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= MAX_LINE_QUANTITY
  );
}

async function runCartAction(
  action: () => Promise<void>,
): Promise<CartActionResult> {
  try {
    await action();
    refresh();

    return {ok: true};
  } catch (error) {
    // ShopifyError messages are safe by construction: no tokens, bodies or cart contents.
    console.error(
      "Cart action failed:",
      error instanceof ShopifyError ? error.message : "unexpected error",
    );

    return {ok: false, error: "failed"};
  }
}

export async function addToCart(variantId: string): Promise<CartActionResult> {
  if (typeof variantId !== "string" || !VARIANT_ID_PATTERN.test(variantId)) {
    return {ok: false, error: "invalid"};
  }

  // Only an in-stock variant of a product on offer right now may be added.
  const offered = await getCurrentPlanProducts();

  if (offered.status === "error") {
    return {ok: false, error: "failed"};
  }

  if (!findPurchasableVariant(offered.products, OFFERED_PLAN_IDS, variantId)) {
    return {ok: false, error: "invalid"};
  }

  return runCartAction(async () => {
    const cartId = await readCartId();
    const existingCart = cartId ? await getCart(cartId) : null;

    // A missing cart (expired or checked out) is replaced rather than treated as an error.
    const cart = existingCart
      ? await addCartLine(existingCart.id, variantId, 1)
      : await createCart(variantId, 1);

    await writeCartId(cart.id);
  });
}

export async function updateCartLine(
  lineId: string,
  quantity: number,
): Promise<CartActionResult> {
  if (
    typeof lineId !== "string" ||
    !CART_LINE_ID_PATTERN.test(lineId) ||
    !isValidQuantity(quantity)
  ) {
    return {ok: false, error: "invalid"};
  }

  return runCartAction(async () => {
    const cartId = await readCartId();

    if (!cartId) {
      throw new ShopifyError("No cart to update.");
    }

    await updateCartLineQuantity(cartId, lineId, quantity);
  });
}

export async function removeFromCart(
  lineId: string,
): Promise<CartActionResult> {
  if (typeof lineId !== "string" || !CART_LINE_ID_PATTERN.test(lineId)) {
    return {ok: false, error: "invalid"};
  }

  return runCartAction(async () => {
    const cartId = await readCartId();

    if (!cartId) {
      throw new ShopifyError("No cart to update.");
    }

    await removeCartLine(cartId, lineId);
  });
}

export type CheckoutActionError =
  | "consent_required"
  | "empty_cart"
  | "login_required"
  | "session_expired"
  | "invalid_details"
  | "agreement_changed"
  | "unavailable"
  | "failed";

export type CheckoutActionResult =
  | {ok: true; checkoutUrl: string}
  | {ok: false; error: CheckoutActionError};

// The only place the Shopify checkout URL is read. It is handed to the browser only when
// the buyer is signed in, and the fingerprint of the agreement they accepted still matches
// the agreement the server builds right now, and the acceptance is recorded on the cart
// first. So the checkbox is not just a UI state, and a changed cart or detail cannot ride on
// an old acceptance. The customer is attached to the cart again here, with a fresh token,
// because the handoff URL logs the buyer in with whatever the cart holds.
// Limit: this guards our own flow. Shopify's hosted checkout can still change the delivery
// address, option and total afterwards, and cannot be gated from this repo.
export async function proceedToCheckout(
  acceptedFingerprint: string,
  selectionInput: unknown,
  locale: string,
): Promise<CheckoutActionResult> {
  // Placeholder legal text must never reach a real checkout; see lib/legal/readiness.ts.
  if (!isLegalContentPublishable()) {
    return {ok: false, error: "unavailable"};
  }

  if (typeof acceptedFingerprint !== "string" || acceptedFingerprint === "") {
    return {ok: false, error: "consent_required"};
  }

  if (!hasLocale(routing.locales, locale)) {
    return {ok: false, error: "failed"};
  }

  const selection = parseCheckoutSelection(selectionInput);

  if (!selection) {
    return {ok: false, error: "invalid_details"};
  }

  // Keep request-time cookie reads outside the try/catch below.
  const inputs = await readCheckoutInputs();
  const invoice = await readInvoiceDetails(inputs.cartId);

  // No saved choice for this cart (expired, tampered with, or left from an earlier order) is
  // never read as "individual": the buyer goes back to step 1 and chooses again.
  if (!invoice) {
    return {ok: false, error: "invalid_details"};
  }

  try {
    const state = await prepareCheckoutState(inputs, selection);

    if (state.status !== "ready") {
      return {ok: false, error: state.status === "empty" ? "empty_cart" : state.status};
    }

    if (state.fingerprint !== acceptedFingerprint) {
      return {ok: false, error: "agreement_changed"};
    }

    // "Same as delivery" leaves billingAddress null; either way one of them exists.
    const companyAddress = state.snapshot.buyer.billingAddress ?? state.snapshot.buyer.shippingAddress;

    if (!companyAddress) {
      return {ok: false, error: "invalid_details"};
    }

    const handoff = await setCartAttributesForCheckout(state.cart.id, {
      [CONSENT_ATTRIBUTE_KEYS.accepted]: "accepted",
      [CONSENT_ATTRIBUTE_KEYS.documentsVersion]: LEGAL_DOCUMENTS_VERSION,
      [CONSENT_ATTRIBUTE_KEYS.acceptedAt]: new Date().toISOString(),
      [CONSENT_ATTRIBUTE_KEYS.locale]: locale,
      [CONSENT_ATTRIBUTE_KEYS.agreementFingerprint]: state.fingerprint,
      [CONSENT_ATTRIBUTE_KEYS.cartReference]: state.cart.id.split("?")[0],
      [CONSENT_ATTRIBUTE_KEYS.agreedTotal]: `${state.snapshot.total.amount} ${state.snapshot.total.currencyCode}`,
      ...buildInvoiceAttributes(invoice, companyAddress),
    });

    if (handoff.totalQuantity < 1) {
      return {ok: false, error: "empty_cart"};
    }

    if (!handoff.checkoutUrl.startsWith("https://")) {
      return {ok: false, error: "failed"};
    }

    return {ok: true, checkoutUrl: handoff.checkoutUrl};
  } catch (error) {
    console.error(
      "Checkout handoff failed:",
      error instanceof ShopifyError ? error.message : "unexpected error",
    );

    return {ok: false, error: "failed"};
  }
}
