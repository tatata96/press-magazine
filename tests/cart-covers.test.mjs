import assert from "node:assert/strict";
import {beforeEach, describe, it} from "node:test";
import {stubModule} from "./helpers/modules.mjs";

const EUR = (amount) => ({amount, currencyCode: "EUR"});
const gid = (id) => `gid://shopify/ProductVariant/${id}`;

let cartNode;
let offered;
const calls = [];

stubModule("./storefront-client", {
  requestShopifyStorefrontGraphQL: async () => ({cart: cartNode}),
});
const {getCart} = await import("../lib/shopify/cart.ts");

function line(id, title) {
  return {
    id: `gid://shopify/CartLine/${id}`,
    quantity: 1,
    cost: {amountPerQuantity: EUR("20.0"), totalAmount: EUR("20.0")},
    merchandise: {
      id: gid(id),
      title,
      image: {url: `https://cdn.example/${id}.jpg`},
      product: {title: "Press Print", tags: ["current", "print"]},
    },
  };
}

function cartOf(...nodes) {
  return {id: "gid://shopify/Cart/1", totalQuantity: nodes.length, cost: {subtotalAmount: EUR("40.0")}, lines: {nodes}};
}

describe("cart lines", () => {
  it("keeps two covers as two lines, each with its name and thumbnail", async () => {
    cartNode = cartOf(line("1", "Red room"), line("2", "Doorway"));
    const cart = await getCart("x");

    assert.deepEqual(
      cart.lines.map((item) => [item.variantId, item.variantTitle, item.imageUrl]),
      [
        [gid("1"), "Red room", "https://cdn.example/1.jpg"],
        [gid("2"), "Doorway", "https://cdn.example/2.jpg"],
      ],
    );
  });

  it("shows no cover name for an existing cart with the default variant", async () => {
    const old = line("1", "Default Title");

    old.merchandise.image = null;
    cartNode = cartOf(old);
    const [item] = (await getCart("x")).lines;

    assert.equal(item.variantTitle, null);
    assert.equal(item.imageUrl, null);
  });
});

stubModule("next/cache", {refresh: () => {}});
stubModule("next-intl", {hasLocale: () => true});
stubModule("@/i18n/routing", {routing: {locales: ["en", "tr"]}});
stubModule("@/lib/legal/readiness", {isLegalContentPublishable: () => true});
stubModule("@/lib/cookies/cart-cookie", {
  readCartId: async () => "gid://shopify/Cart/1",
  writeCartId: async () => {},
});
stubModule("@/lib/cookies/invoice-cookie", {readInvoiceDetails: async () => null});
stubModule("@/lib/shopify/cart", {
  getCart: async () => ({id: "gid://shopify/Cart/1"}),
  addCartLine: async (cartId, variantId) => {
    calls.push(variantId);

    return {id: cartId};
  },
  createCart: async () => ({id: "new"}),
  removeCartLine: async () => {},
  setCartAttributesForCheckout: async () => {},
  updateCartLineQuantity: async () => {},
});
stubModule("@/lib/shopify/products", {getCurrentPlanProducts: async () => offered});
stubModule("./checkout-state", {prepareCheckoutState: async () => {}, readCheckoutInputs: async () => {}});
const {addToCart} = await import("../app/[locale]/cart/actions.ts");

describe("addToCart", () => {
  const variant = (id, availableForSale) => ({variantId: gid(id), availableForSale});

  beforeEach(() => {
    calls.length = 0;
    offered = {status: "ok", products: {digital: {variants: [variant("9", true)]}, print: {variants: [variant("1", true), variant("2", true), variant("3", false)]}}};
  });

  it("adds exactly the chosen cover", async () => {
    assert.deepEqual(await addToCart(gid("2")), {ok: true});
    assert.deepEqual(calls, [gid("2")]);
  });

  it("rejects sold-out, withdrawn, unknown and malformed variants", async () => {
    for (const id of [gid("3"), gid("9"), gid("404"), "nonsense"]) {
      assert.deepEqual(await addToCart(id), {ok: false, error: "invalid"});
    }
    assert.deepEqual(calls, []);
  });

  it("adds nothing when the offered products cannot be checked", async () => {
    offered = {status: "error"};

    assert.deepEqual(await addToCart(gid("1")), {ok: false, error: "failed"});
    assert.deepEqual(calls, []);
  });
});
