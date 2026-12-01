import {useEffect} from "react";
import type {RefObject} from "react";

// How quickly the loop catches up with the scroll: the time to cover about two thirds of
// what is left to travel.
const SETTLE_MS = 180;
const PIXELS_PER_LINE = 16;
// How far the loop travels for each pixel scrolled or swiped.
const PUSH_STRENGTH = 1.4;
// Momentum after a flick. The loop leaves at the finger's speed, and this long constant
// lets it ease out gently. It is also how far it carries: speed times this time.
const MOMENTUM_MS = 325;
// A finger's speed is measured over the last moments before it lifts.
const SPEED_WINDOW_MS = 100;
// In pixels per millisecond: anything slower is a drag and stops with the finger.
const MIN_FLICK_SPEED = 0.2;
const MAX_FLICK_SPEED = 3;

// Moves the lane's looping groups along as the visitor scrolls or swipes anywhere on the
// page: down or left goes forward, up or right goes back. A flick carries on after the
// finger lifts, until it eases out or the screen is touched again. The page scrolls as
// usual. A paused loop moves too and stays paused. Does nothing before the loop starts, or
// without one (reduced motion).
export function useScrollPush(laneRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const lane = laneRef.current;

    if (!lane) {
      return;
    }
    let remainingPixels = 0;
    let frame = 0;
    let previousFrameTime = 0;
    let settleMs = SETTLE_MS;
    let touchPoint: {x: number; y: number} | null = null;
    // How far the current touch has pushed the loop, over time.
    let touchTrail: {time: number; travelled: number}[] = [];

    // Shifts each group's own CSS animation, so the loop carries on from the new position.
    const moveLoop = (pixels: number) => {
      for (const group of lane.querySelectorAll<HTMLElement>("[data-loop]")) {
        for (const animation of group.getAnimations()) {
          const timing = animation.effect?.getComputedTiming();
          const time = Number(animation.currentTime);
          const delay = Number(timing?.delay);
          const duration = Number(timing?.duration);

          if (!(duration > 0) || !(time >= delay)) {
            continue;
          }
          const shifted = time - delay + (pixels / group.offsetWidth) * duration;

          // Wrapped into one round, so going back never lands before the start.
          animation.currentTime =
            delay + (((shifted % duration) + duration) % duration);
        }
      }
    };

    const glide = (frameTime: number) => {
      const share = 1 - Math.exp((previousFrameTime - frameTime) / settleMs);
      const step =
        Math.abs(remainingPixels) < 0.5
          ? remainingPixels
          : remainingPixels * share;

      previousFrameTime = frameTime;
      remainingPixels -= step;
      moveLoop(step);
      frame = remainingPixels === 0 ? 0 : requestAnimationFrame(glide);
    };

    const push = (pixels: number, nextSettleMs = SETTLE_MS) => {
      settleMs = nextSettleMs;
      remainingPixels += pixels * PUSH_STRENGTH;

      if (frame === 0 && remainingPixels !== 0) {
        previousFrameTime = performance.now();
        frame = requestAnimationFrame(glide);
      }
    };

    const onWheel = (event: WheelEvent) => {
      // A pinch on a trackpad arrives as a wheel event with the control key.
      if (event.ctrlKey) {
        return;
      }
      const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const delta = isSideways ? event.deltaX : event.deltaY;

      // Over the lane a sideways swipe belongs to the photos, not to the browser's
      // back and forward gesture.
      if (
        isSideways &&
        event.target instanceof Node &&
        lane.contains(event.target)
      ) {
        event.preventDefault();
      }
      push(
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? delta * PIXELS_PER_LINE
          : delta,
      );
    };

    const onTouchStart = (event: TouchEvent) => {
      const [touch] = event.touches;

      // A finger on the screen stops the loop, as it stops a scrolling page.
      remainingPixels = 0;
      touchPoint =
        event.touches.length === 1
          ? {x: touch.clientX, y: touch.clientY}
          : null;
      touchTrail = [{time: event.timeStamp, travelled: 0}];
    };

    const onTouchMove = (event: TouchEvent) => {
      const [touch] = event.touches;

      if (!touchPoint || event.touches.length !== 1) {
        return;
      }
      const backX = touchPoint.x - touch.clientX;
      const backY = touchPoint.y - touch.clientY;

      const pixels = Math.abs(backX) > Math.abs(backY) ? backX : backY;
      const travelled = (touchTrail.at(-1)?.travelled ?? 0) + pixels;

      touchPoint = {x: touch.clientX, y: touch.clientY};
      touchTrail.push({time: event.timeStamp, travelled});
      push(pixels);
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!touchPoint || event.touches.length > 0) {
        return;
      }
      touchPoint = null;
      // Empty after a finger that came to rest before lifting, so nothing carries on.
      const recent = touchTrail.filter(
        ({time}) => event.timeStamp - time <= SPEED_WINDOW_MS,
      );
      const [first] = recent;
      const last = recent.at(-1);

      if (!first || !last || event.timeStamp <= first.time) {
        return;
      }
      const speed =
        (last.travelled - first.travelled) / (event.timeStamp - first.time);

      if (Math.abs(speed) < MIN_FLICK_SPEED) {
        return;
      }
      const cappedSpeed =
        Math.sign(speed) * Math.min(Math.abs(speed), MAX_FLICK_SPEED);

      push(cappedSpeed * MOMENTUM_MS, MOMENTUM_MS);
    };

    window.addEventListener("wheel", onWheel, {passive: false});
    window.addEventListener("touchstart", onTouchStart, {passive: true});
    window.addEventListener("touchmove", onTouchMove, {passive: true});
    window.addEventListener("touchend", onTouchEnd, {passive: true});

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [laneRef]);
}
