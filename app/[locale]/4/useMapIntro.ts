import {useEffect, useLayoutEffect, useState} from "react";
import type {RefObject} from "react";
import {getPhraseDelay, HOME_ARRIVAL} from "./intro-timeline";
import type {LineStyle} from "./intro-timeline";

// Module state survives client-side navigation but not a reload, so each sequence of a
// one-screen map plays once per visit, and again on a fresh one such as scanning the QR card.
const playedStyles = new Set<LineStyle>();

export type MapIntro =
  // A scroll-driven map before its script has measured the scroll.
  | {phase: "waiting"}
  // `time` is the point on the timeline, in seconds, that the scroll has reached.
  | {phase: "scrubbing"; time: number}
  // The phrases are appearing (by stylesheet alone) and the rest waits for this script.
  | {phase: "pending"}
  // `lead` is the point on the timeline, in seconds, at which the rest of the map joined.
  | {phase: "playing"; lead: number}
  | {phase: "done"};

// The share of the pinned scroll that builds the map; the rest holds it finished.
const BUILD_SHARE = 0.85;

// Runs the sequence of the map. On first load it plays by itself, and a press or key skips to
// the finished map, so nobody waits to use it.
//
// A scroll-driven map instead follows the scroll while its container holds it in place: the
// element marked data-scroll-track is taller than its sticky first child, and that extra
// height is the length of the sequence. Without it (reduced motion, very short screens) the
// map is finished from the start.
export function useMapIntro(
  mapRef: RefObject<HTMLElement | null>,
  style: LineStyle,
  length: number,
  // Plays the sequence even if it has been seen already.
  isReplay: boolean,
  isScrollDriven: boolean,
): MapIntro {
  const [intro, setIntro] = useState<MapIntro>(() => {
    if (isReplay) {
      return {phase: "pending"};
    }

    if (isScrollDriven) {
      return {phase: "waiting"};
    }

    return {phase: playedStyles.has(style) ? "done" : "pending"};
  });

  // Next keeps a page that was left in the document, state included. A scroll-driven map is
  // reset on the way out, so it follows the scroll again on return.
  useLayoutEffect(() => {
    if (!isScrollDriven) {
      return;
    }

    return () => setIntro({phase: "waiting"});
  }, [isScrollDriven]);

  useEffect(() => {
    const map = mapRef.current;
    const track = map?.closest("[data-scroll-track]");
    const pinned = track?.firstElementChild;

    if (!isScrollDriven || !map || !track || !pinned) {
      return;
    }

    let frame = 0;
    // Set once keyboard focus is in the map, which must then be fully visible.
    let isFinished = false;

    const update = () => {
      const bounds = track.getBoundingClientRect();
      const distance = bounds.height - pinned.getBoundingClientRect().height;

      if (isFinished || distance <= 0) {
        setIntro({phase: "done"});

        return;
      }

      const top = parseFloat(getComputedStyle(pinned).top) || 0;
      const progress = (top - bounds.top) / (distance * BUILD_SHARE);
      // The first phrase is there from the start, so the screen is never blank.
      const time = Math.max(
        getPhraseDelay(0),
        Math.min(Math.max(progress, 0), 1) * length,
      );

      setIntro((current) =>
        current.phase === "scrubbing" && current.time === time
          ? current
          : {phase: "scrubbing", time},
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const handleFocus = (event: FocusEvent) => {
      if (
        event.target instanceof Element &&
        event.target.matches(":focus-visible")
      ) {
        isFinished = true;
        schedule();
      }
    };
    const resizeObserver = new ResizeObserver(schedule);

    resizeObserver.observe(track);
    window.addEventListener("scroll", schedule, {passive: true});
    window.addEventListener("resize", schedule);
    map.addEventListener("focusin", handleFocus);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      map.removeEventListener("focusin", handleFocus);
    };
  }, [isScrollDriven, length, mapRef]);

  useEffect(() => {
    if (intro.phase !== "pending") {
      return;
    }

    const frame = requestAnimationFrame(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setIntro({phase: "done"});

        return;
      }

      // The phrases began with the first paint, so the rest picks up where they are.
      const phrase = mapRef.current?.querySelector("[data-phrase]");
      const elapsed = Number(phrase?.getAnimations()[0]?.currentTime ?? 0);

      playedStyles.add(style);

      setIntro({
        phase: "playing",
        lead: Math.min(elapsed / 1000, HOME_ARRIVAL),
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [intro.phase, mapRef, style]);

  useEffect(() => {
    if (intro.phase !== "playing") {
      return;
    }

    const finish = () => setIntro({phase: "done"});
    const timer = setTimeout(finish, (length - intro.lead) * 1000);

    window.addEventListener("pointerdown", finish, true);
    window.addEventListener("keydown", finish, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", finish, true);
      window.removeEventListener("keydown", finish, true);
    };
  }, [intro, length]);

  return intro;
}
