import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {getEntranceOrder} from "../app/[locale]/entrance-order.ts";

describe("the order images appear in", () => {
  const orderOf = (count) =>
    Array.from({length: count}, (_, index) => getEntranceOrder(index, count));

  it("alternates between the left and right ends, closing in on the middle", () => {
    assert.deepEqual(orderOf(6), [0, 2, 4, 5, 3, 1]);
    assert.deepEqual(orderOf(5), [0, 2, 4, 3, 1]);
  });

  it("handles one and two images", () => {
    assert.deepEqual(orderOf(1), [0]);
    assert.deepEqual(orderOf(2), [0, 1]);
  });
});
