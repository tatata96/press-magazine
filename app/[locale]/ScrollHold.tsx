"use client";

import {useEffect, useRef} from "react";
import type {ReactNode} from "react";
import styles from "./scroll-hold.module.scss";
import {moveLoop} from "./useScrollPush";

type ScrollHoldProps = {
  children: ReactNode;
  className?: string;
  isCentred?: boolean;
};

// Holds its content below the header (with `isCentred`, midway down the space under it, for
// content that does not fill that space itself) while scrolling moves the photo loop inside
// it instead: down goes forward, up goes back. It is held for one full round of the loop,
// the photos travelling as far as the visitor scrolls. Scrolling itself stays native. The
// content is not held with a reduced-motion preference, or when the screen is too short to
// show it down to its last link, which holding would cut off.
export default function ScrollHold({
  children,
  className,
  isCentred = false,
}: ScrollHoldProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const heldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const held = heldRef.current;
    const header = document.querySelector("header");

    if (!track || !held || !header) {
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let holdPixels = 0;
    // Where on the screen the content is held.
    let holdTop = 0;
    let previousOffset = 0;

    // How far into the hold the page is scrolled.
    const getOffset = () =>
      Math.min(
        Math.max(holdTop - track.getBoundingClientRect().top, 0),
        holdPixels,
      );

    const release = () => {
      holdPixels = 0;
      track.style.height = "";
      held.style.position = "";
      held.style.top = "";
    };

    const measure = () => {
      const headerHeight = header.getBoundingClientRect().height;
      const lastLink = Array.from(held.querySelectorAll("a")).at(-1);
      const neededHeight = lastLink
        ? lastLink.getBoundingClientRect().bottom -
          held.getBoundingClientRect().top
        : held.offsetHeight;

      const spareHeight = window.innerHeight - headerHeight - neededHeight;

      const loop = held.querySelector<HTMLElement>("[data-loop]");

      if (!loop || !motion.matches || spareHeight < 0) {
        release();
        return;
      }
      holdTop = headerHeight + (isCentred ? spareHeight / 2 : 0);
      // One group of photos is one round of the loop.
      holdPixels = loop.offsetWidth;
      track.style.height = `${held.offsetHeight + holdPixels}px`;
      held.style.position = "sticky";
      held.style.top = `${holdTop}px`;
      previousOffset = getOffset();
    };

    const onScroll = () => {
      const offset = getOffset();

      if (offset !== previousOffset) {
        moveLoop(held, offset - previousOffset);
        previousOffset = offset;
      }
    };

    const observer = new ResizeObserver(measure);

    observer.observe(held);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, {passive: true});
    motion.addEventListener("change", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", measure);
      release();
    };
  }, [isCentred]);

  return (
    <div ref={trackRef} className={styles.track}>
      <div ref={heldRef} className={className}>
        {children}
      </div>
    </div>
  );
}
