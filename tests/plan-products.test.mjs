import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {
  findPurchasableVariant,
  getDefaultVariant,
  getPrintCoverImageUrl,
  loadPlanProducts,
  planIdFromTags,
  selectPlanProducts,
} from "../lib/shopify/plan-products.ts";

function variant(id, {title = "Default Title", availableForSale = true, amount = "20.0", image = true} = {}) {
  return {
    id: `gid://shopify/ProductVariant/${id}`,
    title,
    availableForSale,
    selectedOptions: [{name: title === "Default Title" ? "Title" : "Cover", value: title}],
    image: image ? {url: `https://cdn.example/${id}.jpg`} : null,
    price: {amount, currencyCode: "EUR"},
  };
}

function product(id, tags, {availableForSale = true, image = true, variants, hasMoreVariants = false} = {}) {
  return {
    tags,
    featuredImage: image ? {url: `https://cdn.example/${id}.jpg`} : null,
    variants: {
      nodes: variants ?? [variant(id, {availableForSale, image})],
      pageInfo: {hasNextPage: hasMoreVariants},
    },
  };
}

function data(nodes, hasNextPage = false) {
  return {products: {nodes, pageInfo: {hasNextPage}}};
}

const DIGITAL = product("d1", ["current", "digital"]);
const PRINT = product("p1", ["current", "print"]);

describe("selectPlanProducts", () => {
  it("picks exactly one current Digital and one current Print product", () => {
    const result = selectPlanProducts(data([DIGITAL, PRINT]));

    const single = (id) => ({
      imageUrl: `https://cdn.example/${id}.jpg`,
      variants: [
        {
          variantId: `gid://shopify/ProductVariant/${id}`,
          title: null,
          selectedOptions: [{name: "Title", value: "Default Title"}],
          price: {amount: "20.0", currencyCode: "EUR"},
          availableForSale: true,
          imageUrl: `https://cdn.example/${id}.jpg`,
        },
      ],
    });

    assert.deepEqual(result, {status: "ok", products: {digital: single("d1"), print: single("p1")}});
  });

  it("leaves a plan null when its current product is missing", () => {
    const result = selectPlanProducts(data([DIGITAL]));

    assert.equal(result.status, "ok");
    assert.ok(result.products.digital);
    assert.equal(result.products.print, null);
    assert.equal(selectPlanProducts(data([])).products.digital, null);
  });

  it("ignores products without the current tag, even if search returned them", () => {
    const old = product("d0", ["digital"]);
    const result = selectPlanProducts(data([old, DIGITAL, PRINT]));

    assert.equal(result.products.digital.variants[0].variantId, "gid://shopify/ProductVariant/d1");
  });

  it("matches tags case-insensitively", () => {
    const result = selectPlanProducts(data([product("d1", ["Current", "Digital"])]));

    assert.ok(result.products.digital);
  });

  it("returns null for a plan with several matches instead of picking one", (t) => {
    t.mock.method(console, "error", () => {});
    const second = product("d2", ["current", "digital"]);
    const result = selectPlanProducts(data([DIGITAL, second, PRINT]));

    assert.equal(result.status, "ok");
    assert.equal(result.products.digital, null);
    assert.ok(result.products.print);
  });

  it("treats a product tagged both digital and print as ambiguous for both plans", (t) => {
    t.mock.method(console, "error", () => {});
    const both = product("x", ["current", "digital", "print"]);
    const result = selectPlanProducts(data([both, DIGITAL, PRINT]));

    assert.equal(result.products.digital, null);
    assert.equal(result.products.print, null);
  });

  it("keeps a sold-out current product but marks it unavailable", () => {
    const soldOut = product("d1", ["current", "digital"], {availableForSale: false});
    const result = selectPlanProducts(data([soldOut, PRINT]));

    assert.equal(result.products.digital.variants[0].availableForSale, false);
  });

  it("returns null for a product without variants", () => {
    const noVariant = product("d1", ["current", "digital"], {variants: []});

    assert.equal(selectPlanProducts(data([noVariant])).products.digital, null);
  });

  it("returns a null image when the product has none", () => {
    const result = selectPlanProducts(data([product("d1", ["current", "digital"], {image: false})]));

    assert.equal(result.products.digital.imageUrl, null);
  });

  it("refuses to choose when results span more than one page", () => {
    assert.throws(() => selectPlanProducts(data([DIGITAL, PRINT], true)));
  });
});

const COVERS = product("p", ["current", "print"], {
  variants: [
    variant("1", {title: "Red room", availableForSale: false, amount: "20.0"}),
    variant("2", {title: "Doorway", amount: "25.0"}),
    variant("3", {title: "Passage", image: false}),
  ],
});

describe("cover variants", () => {
  const {print} = selectPlanProducts(data([COVERS])).products;

  it("keeps every variant in Shopify's order with its own title, price and availability", () => {
    assert.deepEqual(
      print.variants.map((item) => [item.title, item.price.amount, item.availableForSale]),
      [["Red room", "20.0", false], ["Doorway", "25.0", true], ["Passage", "20.0", true]],
    );
  });

  it("falls back to the featured image, or none, when a variant has no image", () => {
    assert.equal(print.variants[2].imageUrl, "https://cdn.example/p.jpg");

    const bare = product("p", ["current", "print"], {image: false, variants: [variant("1", {image: false})]});

    assert.equal(selectPlanProducts(data([bare])).products.print.variants[0].imageUrl, null);
  });

  it("defaults to the first available cover", () => {
    assert.equal(getDefaultVariant(print.variants).title, "Doorway");
  });

  it("defaults to the first cover when all are out of stock", () => {
    const soldOut = [{availableForSale: false, id: 1}, {availableForSale: false, id: 2}];

    assert.equal(getDefaultVariant(soldOut).id, 1);
    assert.equal(getDefaultVariant([]), undefined);
  });

  it("only treats an available variant of an offered product as purchasable", () => {
    const {products} = selectPlanProducts(data([COVERS, DIGITAL]));
    const find = (id) => findPurchasableVariant(products, ["print"], `gid://shopify/ProductVariant/${id}`);

    assert.equal(find("2").title, "Doorway");
    assert.equal(find("1"), null); // sold out
    assert.equal(find("d1"), null); // product not offered
    assert.equal(find("999"), null);
  });

  it("refuses a product with more variants than one page holds", () => {
    const tooMany = product("p", ["current", "print"], {hasMoreVariants: true});

    assert.throws(() => selectPlanProducts(data([tooMany])));
  });
});

describe("getPrintCoverImageUrl", () => {
  it("returns the image of the print cover the Shop page shows by default", () => {
    const result = selectPlanProducts(data([DIGITAL, COVERS]));

    assert.equal(getPrintCoverImageUrl(result), "https://cdn.example/2.jpg");
  });

  it("returns null when Shopify fails, has no print product, or has no image", () => {
    const bare = product("p", ["current", "print"], {image: false});

    assert.equal(getPrintCoverImageUrl({status: "error"}), null);
    assert.equal(getPrintCoverImageUrl(selectPlanProducts(data([DIGITAL]))), null);
    assert.equal(getPrintCoverImageUrl(selectPlanProducts(data([bare]))), null);
  });
});

describe("loadPlanProducts", () => {
  it("returns an error result when Shopify fails", async (t) => {
    const log = t.mock.method(console, "error", () => {});
    const result = await loadPlanProducts(() => Promise.reject(new Error("HTTP 500")));

    assert.deepEqual(result, {status: "error"});
    assert.equal(log.mock.callCount(), 1);
  });

  it("returns an error result when there are too many matches", async (t) => {
    t.mock.method(console, "error", () => {});
    const result = await loadPlanProducts(() => Promise.resolve(data([DIGITAL], true)));

    assert.deepEqual(result, {status: "error"});
  });

  it("returns the selection on success", async () => {
    const result = await loadPlanProducts(() => Promise.resolve(data([DIGITAL, PRINT])));

    assert.equal(result.status, "ok");
  });
});

describe("planIdFromTags", () => {
  it("classifies old and current issues by format tag", () => {
    assert.equal(planIdFromTags(["digital"]), "digital");
    assert.equal(planIdFromTags(["current", "print"]), "print");
  });

  it("returns null when the format is missing or contradictory", () => {
    assert.equal(planIdFromTags([]), null);
    assert.equal(planIdFromTags(["print", "digital"]), null);
  });
});
