import {useEffect, useState} from "react";
import type {RefObject} from "react";
import {HOME_ARRIVAL} from "./intro-timeline";
import type {LineStyle} from "./intro-timeline";

// Module state survives client-side navigation but not a reload, so each sequence plays once
// per visit, and again on a fresh one such as scanning the QR card.
const playedStyles = new Set<LineStyle>();

export type MapIntro =
  // The phrases are appearing (by stylesheet alone) and the rest waits for this script.
  | {phase: "pending"}
  // `lead` is the point on the timeline, in seconds, at which the rest of the map joined.
  | {phase: "playing"; lead: number}
  | {phase: "done"};

// Runs the first-load sequence of the map. Any press or key skips to the finished map, so
// nobody waits to use it. With reduced motion the map is finished from the start.
export function useMapIntro(
  mapRef: RefObject<HTMLElement | null>,
  style: LineStyle,
  length: number,
  // Plays the sequence even if it has been seen already.
  isReplay: boolean,
): MapIntro {
  const [intro, setIntro] = useState<MapIntro>(() =>
    playedStyles.has(style) && !isReplay
      ? {phase: "done"}
      : {phase: "pending"},
  );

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
      const phrase = mapRef.current?.querySelector("h1 span");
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
