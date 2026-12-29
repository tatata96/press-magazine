"use client";

import {useEffect, useRef, type PointerEvent, type RefObject} from "react";

type Point = {x: number; y: number};

type ZoomGestureOptions = {
  zoomAt: (factor: number, anchor: Point) => void;
  /** Called as a second finger lands, so a one-finger drag already under way is dropped. */
  onPinchStart: () => void;
};

function getPinch(pointers: Map<number, Point>) {
  const [first, second] = [...pointers.values()];

  return {
    distance: Math.hypot(first.x - second.x, first.y - second.y),
    middle: {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2},
  };
}

/**
 * Scroll, trackpad pinch and two-finger pinch zooming for the element in `targetRef`. The
 * returned handlers belong on that element, in the capture phase.
 */
export function useZoomGestures(
  targetRef: RefObject<HTMLElement | null>,
  {zoomAt, onPinchStart}: ZoomGestureOptions,
) {
  const pointersRef = useRef(new Map<number, Point>());
  const isPinchingRef = useRef(false);
  const zoomAtRef = useRef(zoomAt);

  useEffect(() => {
    zoomAtRef.current = zoomAt;
  });

  function getAnchor(point: Point): Point {
    const bounds = targetRef.current?.getBoundingClientRect();

    return bounds
      ? {x: point.x - bounds.left - bounds.width / 2, y: point.y - bounds.top - bounds.height / 2}
      : {x: 0, y: 0};
  }

  // Attached by hand: React's wheel listener is passive and cannot stop the browser zooming.
  useEffect(() => {
    const element = targetRef.current;

    function handleWheel(event: WheelEvent) {
      event.preventDefault();

      const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
      // A trackpad pinch arrives as a wheel with Ctrl held, in much smaller steps.
      const speed = event.ctrlKey ? 0.01 : 0.002;

      zoomAtRef.current(Math.exp(-event.deltaY * speed), {
        x: event.clientX - bounds.left - bounds.width / 2,
        y: event.clientY - bounds.top - bounds.height / 2,
      });
    }

    element?.addEventListener("wheel", handleWheel, {passive: false});

    return () => element?.removeEventListener("wheel", handleWheel);
  }, [targetRef]);

  function endPointer(event: PointerEvent) {
    pointersRef.current.delete(event.pointerId);

    if (isPinchingRef.current) {
      // Lifting the fingers must not also count as a tap or a swipe.
      event.stopPropagation();
      isPinchingRef.current = pointersRef.current.size > 0;
    }
  }

  return {
    onPointerDownCapture(event: PointerEvent) {
      pointersRef.current.set(event.pointerId, {x: event.clientX, y: event.clientY});

      if (pointersRef.current.size === 2) {
        isPinchingRef.current = true;
        onPinchStart();
        event.stopPropagation();
      }
    },
    onPointerMoveCapture(event: PointerEvent) {
      const pointers = pointersRef.current;

      if (!pointers.has(event.pointerId)) {
        return;
      }

      const before = pointers.size === 2 ? getPinch(pointers) : null;

      pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});

      if (isPinchingRef.current) {
        event.stopPropagation();
      }

      if (before && before.distance > 0) {
        const after = getPinch(pointers);

        zoomAt(after.distance / before.distance, getAnchor(after.middle));
      }
    },
    onPointerUpCapture: endPointer,
    onPointerCancelCapture: endPointer,
  };
}
