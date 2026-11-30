import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {getEntranceOrder, togglePhoto} from "../app/[locale]/3/photo-selection.ts";

describe("picking photos", () => {
  it("adds a new photo after those already picked", () => {
    assert.deepEqual(togglePhoto(["a"], "b"), ["a", "b"]);
  });

  it("removes a picked photo and keeps the order of the rest", () => {
    assert.deepEqual(togglePhoto(["a", "b", "c"], "b"), ["a", "c"]);
  });

  it("never removes the last photo, so there is always an image", () => {
    assert.deepEqual(togglePhoto(["a"], "a"), ["a"]);
  });
});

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
