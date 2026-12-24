import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {stubModule} from "./helpers/modules.mjs";

let lineItems;
const money = {amount: "20.0", currencyCode: "EUR"};

stubModule("./client", {
  requestCustomerAccount: async () => ({
    order: {id: "1", name: "#1", totalPrice: money, lineItems: {nodes: lineItems}},
  }),
});
const {getOrder} = await import("../lib/customer-account/customer.ts");

const item = (extra) => ({title: "Press Print", quantity: 1, totalPrice: money, ...extra});

describe("order lines", () => {
  it("shows the purchased cover", async () => {
    lineItems = [item({variantTitle: "Doorway", image: {url: "https://cdn.example/2.jpg"}})];
    const [line] = (await getOrder("token", "1")).lines;

    assert.equal(line.variantTitle, "Doorway");
    assert.equal(line.imageUrl, "https://cdn.example/2.jpg");
  });

  it("handles historical orders without a cover or image", async () => {
    lineItems = [item({variantTitle: null, image: null}), item({variantTitle: "Default Title", image: null})];
    const {lines} = await getOrder("token", "1");

    assert.deepEqual(lines.map((line) => [line.variantTitle, line.imageUrl]), [[null, null], [null, null]]);
  });
});
