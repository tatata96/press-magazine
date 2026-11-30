import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {
  getVisibleRows,
  LAYOUTS,
  MENU,
  PIECES,
} from "../app/[locale]/2/layouts.ts";

const NOTHING = Object.fromEntries(PIECES.map(({id}) => [id, false]));
const EVERYTHING = Object.fromEntries(PIECES.map(({id}) => [id, true]));
const idsOf = (rows) => rows.flatMap((row) => row.cells.map((cell) => cell.id));
// The cover lies over the arrangement, so it never takes a cell.
const placed = PIECES.map(({id}) => id).filter((id) => id !== "cover");

describe("poster layouts", () => {
  for (const layout of LAYOUTS) {
    for (const screen of ["wide", "tall"]) {
      const name = `${layout.id}, ${screen}`;

      it(`holds every menu link and piece exactly once (${name})`, () => {
        const ids = idsOf(getVisibleRows(layout, screen, EVERYTHING));

        assert.deepEqual([...ids].sort(), [...MENU, ...placed].sort());
      });

      it(`keeps the menu and leaves no empty row with every piece hidden (${name})`, () => {
        const rows = getVisibleRows(layout, screen, NOTHING);

        assert.deepEqual(idsOf(rows).sort(), [...MENU].sort());
        assert.ok(rows.every((row) => row.cells.length > 0));
      });
    }
  }

  it("opens each layout with a setting for every piece", () => {
    for (const layout of LAYOUTS) {
      assert.deepEqual(
        Object.keys(layout.pieces).sort(),
        PIECES.map(({id}) => id).sort(),
      );
    }
  });
});
