"use client";

import {useEffect, useRef, type ReactNode} from "react";
import gsap from "gsap";
import styles from "./cover.module.scss";

const MAX_DRIFT_PX = 8;

type CoverSheenProps = {
  children: ReactNode;
  // How much of the full drift this cover takes, from -1 to 1. The sign is its direction.
  share: number;
  // How long the cover and its light take to catch up with the cursor.
  followSeconds: number;
  // How far the cover turns towards the cursor at the edge of the screen, in degrees.
  tilt?: number;
  // How far the cover slides left and right with the cursor, in px.
  sway?: number;
};

// Moves a soft highlight across the cover, like light on coated paper, following the
// cursor. The cover also drifts a few pixels up or down while its shadow stays where it was,
// which reads as depth. Only for a mouse or trackpad without a reduced-motion preference;
// otherwise the cover stays static.
export default function CoverSheen({
  children,
  share,
  followSeconds,
  tilt = 0,
  sway = 0,
}: CoverSheenProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }
    const canFollow = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches;

    if (!canFollow) {
      return;
    }

    const follow = {duration: followSeconds, ease: "power3.out"};
    const driftX = gsap.quickTo(element, "x", follow);
    const driftY = gsap.quickTo(element, "y", follow);
    const sheenX = gsap.quickTo(element, "--sheen-x", follow);
    const sheenY = gsap.quickTo(element, "--sheen-y", follow);
    const shadowX = gsap.quickTo(element, "--shadow-x", follow);
    const shadowY = gsap.quickTo(element, "--shadow-y", follow);

    // Perspective is what makes the turn read as depth rather than a squeeze.
    gsap.set(element, {transformPerspective: 900});
    const turnX = gsap.quickTo(element, "rotationX", follow);
    const turnY = gsap.quickTo(element, "rotationY", follow);

    // x and y are the cursor's position across the viewport, from -1 to 1. The highlight
    // sits at the matching point of the cover (0-100%). Sideways and vertical movement both
    // drive the drift, and the shadow moves against it.
    const lean = (x: number, y: number) => {
      const drift = gsap.utils.clamp(-1, 1, x + y) * share * MAX_DRIFT_PX;

      driftX(x * sway);
      // Like the vertical drift, the shadow stays behind.
      shadowX(-x * sway);
      driftY(drift);
      sheenX(50 + x * 50);
      sheenY(50 + y * 50);
      shadowY(-drift);
      // The side under the cursor gives way, as if pressed.
      turnX(-y * tilt);
      turnY(x * tilt);
    };
    const onPointerMove = (event: PointerEvent) => {
      lean(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    const onLeave = () => lean(0, 0);

    element.dataset.sheen = "on";
    window.addEventListener("pointermove", onPointerMove, {passive: true});
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      gsap.killTweensOf(element);
      gsap.set(element, {clearProps: "all"});
      delete element.dataset.sheen;
    };
  }, [share, followSeconds, tilt, sway]);

  return (
    <div ref={ref} className={styles.sheen}>
      {children}
    </div>
  );
}
