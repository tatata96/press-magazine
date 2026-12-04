"use client";

import {useEffect, useRef} from "react";
import Logo from "@/app/components/logo/Logo";
import styles from "./shrinking-wordmark.module.scss";

type ShrinkingWordmarkProps = {
  className: string;
};

// The large wordmark. Scrolling shrinks it into the header logo's place, where the header's
// own logo takes over and stays. It slows into its place, landing as the element after it
// (which overlaps it) reaches the header, or the place where ScrollHold holds it, and
// scrolling stays native. With a reduced-motion preference it
// stays put. The page's styles hide the header logo until then.
export default function ShrinkingWordmark({className}: ShrinkingWordmarkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const movingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Holds the wordmark's place in the page while the wordmark itself moves.
    const wordmark = ref.current;
    const moving = movingRef.current;
    const follower = wordmark?.nextElementSibling;
    const header = document.querySelector("header");
    const logo = header?.querySelector<HTMLElement>("a:has(> img)");

    if (!wordmark || !moving || !follower || !header || !logo) {
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    // At rest: how far to scroll, where the wordmark's top starts and ends on the screen,
    // and the size it ends at.
    let distance = 0;
    let startTop = 0;
    let endTop = 0;
    let endScale = 1;
    let left = 0;
    let width = 0;

    const reset = () => {
      moving.removeAttribute("style");
      logo.style.visibility = "";
      header.style.background = "";
    };

    const update = () => {
      if (!motion.matches || distance <= 0) {
        reset();
        return;
      }
      const scrolled = Math.min(Math.max(window.scrollY / distance, 0), 1);
      // Eases out, so the wordmark settles into the header rather than stopping dead.
      const progress = 1 - (1 - scrolled) ** 2;
      const hasLanded = scrolled === 1;
      const top = startTop + (endTop - startTop) * progress;
      const scale = 1 - (1 - endScale) * progress;

      // Fixed to the screen, so it never has to chase the page's scrolling.
      moving.style.position = "fixed";
      moving.style.top = "0";
      moving.style.left = `${left}px`;
      moving.style.width = `${width}px`;
      moving.style.transform = `translateY(${top}px) scale(${scale})`;
      moving.style.visibility = hasLanded ? "hidden" : "";
      logo.style.visibility = hasLanded ? "visible" : "";
      // See-through until then, so the wordmark is not lost behind the header on its way.
      header.style.background = hasLanded ? "" : "transparent";
    };

    const measure = () => {
      const start = wordmark.getBoundingClientRect();
      const end = logo.getBoundingClientRect();
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      startTop = start.top + window.scrollY;
      endTop = end.top;
      left = start.left;
      width = start.width;
      endScale = end.width / start.width;
      const held = follower.firstElementChild;
      const heldStyle = held ? getComputedStyle(held) : null;
      const restingTop =
        heldStyle?.position === "sticky"
          ? parseFloat(heldStyle.top)
          : header.getBoundingClientRect().bottom;

      // A page too short to scroll that far still lands at its foot.
      distance = Math.min(
        follower.getBoundingClientRect().top + window.scrollY - restingTop,
        maxScroll,
      );
      update();
    };

    const observer = new ResizeObserver(measure);

    observer.observe(document.body);
    observer.observe(wordmark);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", update, {passive: true});
    motion.addEventListener("change", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
      motion.removeEventListener("change", measure);
      reset();
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.wordmark} ${className}`}>
      <div ref={movingRef} className={styles.moving}>
        <Logo className={styles.image} />
      </div>
    </div>
  );
}
