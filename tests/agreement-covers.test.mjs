import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {stubModule} from "./helpers/modules.mjs";

const EUR = (amount) => ({amount, currencyCode: "EUR"});
const ADDRESS = {id: "a", firstName: "Ada", lastName: "Lovelace", address1: "1 Street", address2: "", city: "Istanbul", zip: "34000", countryCode: "TR"};

let cartLine;

stubModule("@/lib/cookies/cart-cookie", {readCartId: async () => "cart"});
stubModule("@/lib/customer-account/customer", {
  getCustomer: async () => ({firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", addresses: [ADDRESS]}),
});
stubModule("@/lib/customer-account/session", {getSessionState: async () => ({})});
stubModule("@/lib/shopify/countries", {getSellingCountryCodes: async () => ["TR"]});
stubModule("@/lib/shopify/cart", {
  setCartForCustomer: async () => {},
  getCartWithCheckoutContext: async () => ({
    cart: {id: "cart", subtotal: EUR("20.0"), lines: [cartLine]},
    context: {requiresShipping: true, delivery: null, total: EUR("20.0"), totalIsEstimated: false},
  }),
});
const {prepareCheckoutState} = await import("../app/[locale]/cart/checkout-state.ts");

async function prepare(variantId, variantTitle) {
  cartLine = {variantId, variantTitle, productTitle: "Press Print", planId: "print", quantity: 1, unitPrice: EUR("20.0"), totalPrice: EUR("20.0")};

  return prepareCheckoutState(
    {cartId: "cart", session: {status: "active", accessToken: "token"}},
    {phone: "+905551112233", shippingAddressId: "a", billingAddressId: null},
  );
}

describe("agreement fingerprint", () => {
  it("states the chosen cover and changes when the variant changes", async () => {
    const red = await prepare("1", "Red room");
    const door = await prepare("2", "Doorway");

    assert.equal(red.snapshot.lines[0].variantTitle, "Red room");
    assert.notEqual(red.fingerprint, door.fingerprint);
    // Two variants that happen to share a name are still different purchases.
    assert.notEqual(red.fingerprint, (await prepare("3", "Red room")).fingerprint);
    assert.equal(red.fingerprint, (await prepare("1", "Red room")).fingerprint);
  });
});
