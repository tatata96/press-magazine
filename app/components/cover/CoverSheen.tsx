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
};

// Moves a soft highlight across the cover, like light on coated paper, following the
// cursor. The cover also drifts a few pixels up or down while its shadow stays where it was,
// which reads as depth. Only for a mouse or trackpad without a reduced-motion preference;
// otherwise the cover stays static.
export default function CoverSheen({
  children,
  share,
  followSeconds,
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
    const driftY = gsap.quickTo(element, "y", follow);
    const sheenX = gsap.quickTo(element, "--sheen-x", follow);
    const sheenY = gsap.quickTo(element, "--sheen-y", follow);
    const shadowY = gsap.quickTo(element, "--shadow-y", follow);

    // x and y are the cursor's position across the viewport, from -1 to 1. The highlight
    // sits at the matching point of the cover (0-100%). Sideways and vertical movement both
    // drive the drift, and the shadow moves against it.
    const lean = (x: number, y: number) => {
      const drift = gsap.utils.clamp(-1, 1, x + y) * share * MAX_DRIFT_PX;

      driftY(drift);
      sheenX(50 + x * 50);
      sheenY(50 + y * 50);
      shadowY(-drift);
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
  }, [share, followSeconds]);

  return (
    <div ref={ref} className={styles.sheen}>
      {children}
    </div>
  );
}
