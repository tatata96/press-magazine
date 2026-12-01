import {useEffect, useLayoutEffect, useState} from "react";
import type {RefObject} from "react";
import {HOME_ARRIVAL} from "./intro-timeline";
import type {LineStyle} from "./intro-timeline";

// Module state survives client-side navigation but not a reload, so each sequence of a
// one-screen map plays once per visit, and again on a fresh one such as scanning the QR card.
const playedStyles = new Set<LineStyle>();

export type MapIntro =
  // Hidden until the reader scrolls to the map.
  | {phase: "waiting"}
  // The phrases are appearing (by stylesheet alone) and the rest waits for this script.
  | {phase: "pending"}
  // `lead` is the point on the timeline, in seconds, at which the rest of the map joined.
  | {phase: "playing"; lead: number}
  | {phase: "done"};

// Runs the first-load sequence of the map. A press or key skips to the finished map, so
// nobody waits to use it. With reduced motion the map is finished from the start.
//
// A map further down a page waits until it is scrolled to, and plays again each time the
// page is opened. Scrolling must not skip the sequence there, so only a click or the Tab key
// does.
export function useMapIntro(
  mapRef: RefObject<HTMLElement | null>,
  style: LineStyle,
  length: number,
  // Plays the sequence even if it has been seen already.
  isReplay: boolean,
  startsInView: boolean,
): MapIntro {
  const [intro, setIntro] = useState<MapIntro>(() => {
    if (isReplay) {
      return {phase: "pending"};
    }

    if (startsInView) {
      return {phase: "waiting"};
    }

    return {phase: playedStyles.has(style) ? "done" : "pending"};
  });

  // Next keeps a page that was left in the document, state included. A map further down it
  // is reset on the way out, so it is ready to play on return.
  useLayoutEffect(() => {
    if (!startsInView) {
      return;
    }

    return () => setIntro({phase: "waiting"});
  }, [startsInView]);

  useEffect(() => {
    const map = mapRef.current;

    if (intro.phase !== "waiting" || !map) {
      return;
    }

    // Half of the map, or enough of it to fill half of a shorter screen.
    const threshold = Math.min(0.5, window.innerHeight / 2 / map.offsetHeight);
    const observer = new IntersectionObserver(
      ([entry]) => {
        // The tolerance allows for rounding in the reported ratio.
        if (entry.intersectionRatio >= threshold - 0.01) {
          setIntro({phase: "pending"});
        }
      },
      {threshold},
    );
    // Focus reaching a link in the map means the reader is already using it.
    const finish = () => setIntro({phase: "done"});

    observer.observe(map);
    map.addEventListener("focusin", finish);

    return () => {
      observer.disconnect();
      map.removeEventListener("focusin", finish);
    };
  }, [intro.phase, mapRef]);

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

      if (!startsInView) {
        playedStyles.add(style);
      }

      setIntro({
        phase: "playing",
        lead: Math.min(elapsed / 1000, HOME_ARRIVAL),
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [intro.phase, mapRef, startsInView, style]);

  useEffect(() => {
    if (intro.phase !== "playing") {
      return;
    }

    const finish = () => setIntro({phase: "done"});
    const timer = setTimeout(finish, (length - intro.lead) * 1000);
    // A touch that starts a scroll is a press, but never a click.
    const pressEvent = startsInView ? "click" : "pointerdown";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!startsInView || event.key === "Tab") {
        finish();
      }
    };

    window.addEventListener(pressEvent, finish, true);
    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener(pressEvent, finish, true);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [intro, length, startsInView]);

  return intro;
}
