"use client";

import {useRef, useState, type PointerEvent} from "react";
import {
  canFocusPage,
  getFocusStep,
  getZoomLevels,
  panAroundPoint,
  type PageSide,
  type TurnDirection,
} from "./reader-layout";

const NO_PAN = {x: 0, y: 0};
const SWIPE_DISTANCE = 48;

type BookViewOptions = {
  /** How much the spread must be enlarged for one page to fill the stage. */
  pageZoom: number;
  visiblePageCount: number;
  turn: (direction: TurnDirection) => void;
  getPanLimit: (zoom: number) => {x: number; y: number};
  /** Screen width of one page before zooming. */
  pageWidth: number;
};

/** Zoom, the focused page and panning. */
export function useBookView({
  pageZoom,
  visiblePageCount,
  turn,
  getPanLimit,
  pageWidth,
}: BookViewOptions) {
  // `isFree` marks a zoom made by pinching or scrolling, which follows no particular page.
  const [state, setState] = useState({zoom: 1, pan: NO_PAN, isFree: false});
  const [side, setSide] = useState<PageSide>("left");
  const dragRef = useRef<{startX: number; startY: number; panX: number; panY: number} | null>(null);

  const levels = getZoomLevels(pageZoom);
  const maxZoom = levels[levels.length - 1];
  const zoom = Math.min(maxZoom, state.zoom);
  const {pan, isFree} = state;
  const isZoomed = zoom > 1;
  const isPageFocused = isZoomed && !isFree && canFocusPage(pageZoom);
  const focusSide = isPageFocused && visiblePageCount === 2 ? side : null;

  function zoomTo(nextZoom: number) {
    setState({zoom: nextZoom, pan: NO_PAN, isFree: false});
  }

  function resetPan() {
    setState((current) => ({...current, pan: NO_PAN}));
  }

  function zoomToSide(nextSide: PageSide) {
    setSide(nextSide);
    zoomTo(levels[1]);
  }

  /** Zooms by `factor` towards a point given as an offset from the centre of the stage. */
  function zoomAt(factor: number, anchor: {x: number; y: number}) {
    setState((current) => {
      const nextZoom = Math.min(maxZoom, Math.max(1, current.zoom * factor));

      if (nextZoom === 1) {
        return {zoom: 1, pan: NO_PAN, isFree: false};
      }

      // Leaving a focused page: carry its offset into the pan so the view does not jump.
      const isLeavingPage =
        !current.isFree && current.zoom > 1 && canFocusPage(pageZoom) && visiblePageCount === 2;
      const focusShift = isLeavingPage
        ? (pageWidth / 2) * current.zoom * (side === "left" ? 1 : -1)
        : 0;
      const around = panAroundPoint(
        {x: current.pan.x + focusShift, y: current.pan.y},
        anchor,
        nextZoom / current.zoom,
      );
      const limit = getPanLimit(nextZoom);

      return {
        zoom: nextZoom,
        pan: {
          x: Math.min(limit.x, Math.max(-limit.x, around.x)),
          y: Math.min(limit.y, Math.max(-limit.y, around.y)),
        },
        isFree: true,
      };
    });
  }

  function step(direction: TurnDirection) {
    resetPan();

    if (!isPageFocused) {
      turn(direction);

      return;
    }

    const focusStep = getFocusStep(direction, side, visiblePageCount);

    setSide(focusStep.side);

    if (focusStep.turns) {
      turn(direction);
    }
  }

  /** Handlers for the surface that covers the book while zoomed. */
  const panHandlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {startX: event.clientX, startY: event.clientY, panX: pan.x, panY: pan.y};
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const drag = dragRef.current;

      if (!drag) {
        return;
      }

      const limit = getPanLimit(zoom);
      const x = drag.panX + event.clientX - drag.startX;
      const y = drag.panY + event.clientY - drag.startY;

      setState((current) => ({
        ...current,
        pan: {
          x: Math.min(limit.x, Math.max(-limit.x, x)),
          y: Math.min(limit.y, Math.max(-limit.y, y)),
        },
      }));
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const drag = dragRef.current;

      dragRef.current = null;

      if (!drag || !isPageFocused || zoom !== levels[1]) {
        return;
      }

      const distanceX = event.clientX - drag.startX;
      const distanceY = event.clientY - drag.startY;

      if (Math.abs(distanceX) > SWIPE_DISTANCE && Math.abs(distanceX) > Math.abs(distanceY)) {
        step(distanceX < 0 ? "next" : "previous");
      }
    },
    onPointerCancel() {
      dragRef.current = null;
    },
  };

  return {
    zoom,
    isZoomed,
    focusSide,
    pan: isZoomed ? pan : NO_PAN,
    canZoomIn: zoom < maxZoom,
    zoomIn: () => zoomTo(levels.find((level) => level > zoom + 0.01) ?? maxZoom),
    zoomOut: () => zoomTo(levels.findLast((level) => level < zoom - 0.01) ?? 1),
    resetZoom: () => zoomTo(1),
    zoomToSide,
    zoomAt,
    step,
    resetPan,
    cancelDrag: () => {
      dragRef.current = null;
    },
    panHandlers,
  };
}
