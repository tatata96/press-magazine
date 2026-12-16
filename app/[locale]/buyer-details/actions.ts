"use server";

import {hasLocale} from "next-intl";
import {routing} from "@/i18n/routing";
import {CustomerAccountError} from "@/lib/customer-account/types";
import {isLegalContentPublishable} from "@/lib/legal/readiness";
import {readCartId} from "@/lib/cookies/cart-cookie";
import {writeInvoiceDetails} from "@/lib/cookies/invoice-cookie";
import {ShopifyError} from "@/lib/shopify/admin-client";
import {buildPreparedCheckout, type PreparedCheckout} from "../cart/build-agreement-data";
import type {CheckoutActionError} from "../cart/actions";
import {prepareCheckoutState, readCheckoutInputs} from "../cart/checkout-state";
import {parseCheckoutSelection} from "./checkout-selection";
import type {FormErrors} from "./buyer-details";
import {parseInvoiceDetails, validateCorporateInvoice} from "./invoice-details";

export type PrepareCheckoutResult =
  | {ok: true; checkout: PreparedCheckout}
  | {ok: false; error: Exclude<CheckoutActionError, "consent_required" | "agreement_changed">};

// Builds the personalized agreements for what the buyer has chosen. It is public, so the
// selection is validated again, and the buyer, their addresses and whether a delivery address
// is needed all come from Shopify, never from the browser.
export async function prepareCheckout(
  selectionInput: unknown,
  locale: string,
): Promise<PrepareCheckoutResult> {
  if (!hasLocale(routing.locales, locale)) {
    return {ok: false, error: "failed"};
  }

  // No personal data is processed for a checkout that cannot open yet.
  if (!isLegalContentPublishable()) {
    return {ok: false, error: "unavailable"};
  }

  const selection = parseCheckoutSelection(selectionInput);

  if (!selection) {
    return {ok: false, error: "invalid_details"};
  }

  // Keep request-time cookie reads outside the try/catch below.
  const inputs = await readCheckoutInputs();

  try {
    const state = await prepareCheckoutState(inputs, selection);

    if (state.status !== "ready") {
      return {ok: false, error: state.status === "empty" ? "empty_cart" : state.status};
    }

    return {ok: true, checkout: await buildPreparedCheckout(state, locale)};
  } catch (error) {
    // Never log submitted or account values; these messages only carry codes.
    console.error(
      "Preparing checkout failed:",
      error instanceof ShopifyError || error instanceof CustomerAccountError
        ? error.message
        : "unexpected error",
    );

    return {ok: false, error: "failed"};
  }
}

export type SaveInvoiceResult =
  | {ok: true}
  | {ok: false; error: "invalid"; errors: FormErrors}
  | {ok: false; error: "failed"};

// Step 1 stores the invoice choice here, and the review and checkout steps read it back on the
// server, so it never appears in a URL or in anything the browser sends later. Public endpoint:
// the input is validated again.
export async function saveInvoiceDetails(input: unknown): Promise<SaveInvoiceResult> {
  const invoice = parseInvoiceDetails(input);

  if (!invoice) {
    const candidate = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
    const text = (value: unknown) => (typeof value === "string" ? value : "");
    const errors = validateCorporateInvoice({
      companyName: text(candidate.companyName),
      taxNumber: text(candidate.taxNumber),
      taxOffice: text(candidate.taxOffice),
      isEInvoiceTaxpayer: typeof candidate.isEInvoiceTaxpayer === "boolean" ? candidate.isEInvoiceTaxpayer : null,
    });

    // Not a corporate form problem (unknown type, bad shape): nothing to point a field at.
    return Object.keys(errors).length > 0 ? {ok: false, error: "invalid", errors} : {ok: false, error: "failed"};
  }

  // The invoice belongs to this cart only; without one there is nothing to attach it to.
  const cartId = await readCartId();

  if (!cartId) {
    return {ok: false, error: "failed"};
  }

  try {
    await writeInvoiceDetails(cartId, invoice);

    return {ok: true};
  } catch {
    // Never log the submitted values.
    console.error("Saving invoice details failed.");

    return {ok: false, error: "failed"};
  }
}
