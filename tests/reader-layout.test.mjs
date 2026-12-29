import assert from "node:assert/strict";
import {describe, it} from "node:test";
import "./helpers/modules.mjs";

const {
  formatPageLabel,
  getFocusStep,
  getPagesToLoad,
  getSpreads,
  getZoomLevels,
  panAroundPoint,
} = await import("@/app/reader/reader-layout");
const {traceLeaf} = await import("@/app/reader/page-profile");

describe("getSpreads", () => {
  it("keeps the cover and the closing page on their own", () => {
    assert.deepEqual(getSpreads(6), [[0], [1, 2], [3, 4], [5]]);
  });
});

describe("zoomed reading", () => {
  it("zooms to one page first on narrow screens", () => {
    assert.equal(getZoomLevels(2)[1], 2);
    assert.equal(getZoomLevels(0.9)[1], 1.5);
  });

  it("crosses the spread before turning the leaf", () => {
    assert.deepEqual(getFocusStep("next", "left", 2), {turns: false, side: "right"});
    assert.deepEqual(getFocusStep("next", "right", 2), {turns: true, side: "left"});
    assert.deepEqual(getFocusStep("previous", "right", 2), {turns: false, side: "left"});
    assert.deepEqual(getFocusStep("previous", "left", 2), {turns: true, side: "right"});
  });

  it("turns straight away from a lone page", () => {
    assert.deepEqual(getFocusStep("next", "right", 1), {turns: true, side: "left"});
  });
});

describe("panAroundPoint", () => {
  it("keeps the point under the pointer still", () => {
    const pan = {x: 20, y: -10};
    const anchor = {x: 100, y: 50};
    const next = panAroundPoint(pan, anchor, 2);

    // The content point under the anchor, measured in unzoomed pixels, before and after.
    assert.equal((anchor.x - next.x) / 2, anchor.x - pan.x);
    assert.equal((anchor.y - next.y) / 2, anchor.y - pan.y);
  });
});

describe("traceLeaf", () => {
  const trace = (progress) => {
    const [x, z, angle] = [0, 1, 2].map(() => new Float32Array(21));

    traceLeaf({progress, direction: 1, rightLift: 0.4, leftLift: 0.4}, 20, x, z, angle);

    return {x, z};
  };

  it("lies to the right before a turn and mirrors to the left after it", () => {
    const before = trace(0);
    const after = trace(1);

    assert.ok(before.x[20] > 0.9);
    assert.ok(Math.abs(before.x[20] + after.x[20]) < 0.001);
    assert.ok(Math.abs(before.z[20] - after.z[20]) < 0.001);
  });

  it("lifts off the table while turning", () => {
    assert.ok(trace(0.5).z[20] > 0.5);
  });
});

describe("page labels and loading", () => {
  it("labels one page or a spread", () => {
    assert.equal(formatPageLabel([0], 14), "1 / 14");
    assert.equal(formatPageLabel([1, 2], 14), "2–3 / 14");
  });

  it("loads only the pages around the current one", () => {
    assert.deepEqual(getPagesToLoad(0, 14), [0, 1, 2, 3, 4]);
    assert.deepEqual(getPagesToLoad(13, 14), [10, 11, 12, 13]);
  });
});
