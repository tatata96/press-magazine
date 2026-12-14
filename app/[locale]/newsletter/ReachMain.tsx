"use client";

import type {PointerEvent, ReactNode} from "react";
import styles from "./variants.module.scss";

// THROWAWAY: motion exploration. Tracks the mouse and exposes how close it is to
// each side edge (0 to 1) as CSS variables, so the envelopes can lean in.
export default function ReachMain({
  motion,
  children,
}: {
  motion?: string;
  children: ReactNode;
}) {
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if ((motion !== "3" && motion !== "4") || event.pointerType !== "mouse") {
      return;
    }
    const x = event.clientX / window.innerWidth;
    const target = event.currentTarget.style;

    target.setProperty("--reach-left", String(Math.max(0, 1 - x * 2)));
    target.setProperty("--reach-right", String(Math.max(0, x * 2 - 1)));
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--reach-left", "0");
    event.currentTarget.style.setProperty("--reach-right", "0");
  }

  return (
    <main
      className={styles.stack}
      data-motion={motion}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </main>
  );
}
