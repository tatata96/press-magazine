export type TurnDirection = "next" | "previous";

export type PageSide = "left" | "right";

/** Width divided by height of one magazine page. */
export const PAGE_RATIO = 2400 / 3272;

const PAGES_LOADED_BEHIND = 3;
const PAGES_LOADED_AHEAD = 4;
// Below this, one page is hardly larger than it already is in the spread.
const MIN_USEFUL_PAGE_ZOOM = 1.25;

/** The page indexes visible together, in reading order: cover, pairs, closing page. */
export function getSpreads(pageCount: number): number[][] {
  const spreads: number[][] = [[0]];

  for (let pageIndex = 1; pageIndex < pageCount; pageIndex += 2) {
    spreads.push(pageIndex + 1 < pageCount ? [pageIndex, pageIndex + 1] : [pageIndex]);
  }

  return spreads;
}

export function formatPageLabel(visiblePages: number[], pageCount: number): string {
  return `${visiblePages.map((pageIndex) => pageIndex + 1).join("–")} / ${pageCount}`;
}

export function getPagesToLoad(currentPage: number, pageCount: number): number[] {
  const first = Math.max(0, currentPage - PAGES_LOADED_BEHIND);
  const last = Math.min(pageCount - 1, currentPage + PAGES_LOADED_AHEAD);

  return Array.from({length: last - first + 1}, (_, offset) => first + offset);
}

/** True on narrow screens, where zooming reads one page at a time. */
export function canFocusPage(pageZoom: number): boolean {
  return pageZoom >= MIN_USEFUL_PAGE_ZOOM;
}

/** Zoom levels: the whole spread, then two closer steps. */
export function getZoomLevels(pageZoom: number): number[] {
  return canFocusPage(pageZoom) ? [1, pageZoom, pageZoom * 1.7] : [1, 1.5, 2.5];
}

/**
 * The pan that keeps the point under the pointer still while the zoom changes. `anchor` and
 * `pan` are screen offsets from the centre of the stage.
 */
export function panAroundPoint(
  pan: {x: number; y: number},
  anchor: {x: number; y: number},
  zoomRatio: number,
): {x: number; y: number} {
  return {
    x: anchor.x - (anchor.x - pan.x) * zoomRatio,
    y: anchor.y - (anchor.y - pan.y) * zoomRatio,
  };
}

/** Where reading goes next when one page fills the screen: across the spread, or over the leaf. */
export function getFocusStep(
  direction: TurnDirection,
  side: PageSide,
  visiblePageCount: number,
): {turns: boolean; side: PageSide} {
  const acrossSide: PageSide = direction === "next" ? "right" : "left";
  const hasFacingPage = visiblePageCount === 2 && side !== acrossSide;

  if (hasFacingPage) {
    return {turns: false, side: acrossSide};
  }

  return {turns: true, side: direction === "next" ? "left" : "right"};
}
