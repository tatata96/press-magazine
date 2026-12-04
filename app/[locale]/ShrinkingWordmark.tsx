"use client";

import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {useEffect, useRef} from "react";
import Logo from "@/app/components/logo/Logo";
import styles from "./shrinking-wordmark.module.scss";

gsap.registerPlugin(ScrollTrigger);

// How quickly the wordmark catches up with the scroll: the time to cover about two thirds
// of what is left to travel. A swipe covers the whole way in a few frames, which would
// otherwise show as jumps.
const SETTLE_MS = 50;

type ShrinkingWordmarkProps = {
  className: string;
  usesScrollTrigger?: boolean;
};

// The large wordmark. Scrolling shrinks it into the header logo's place, where the header's
// own logo takes over and stays. It slows into its place, landing as the element after it
// (which overlaps it) reaches the header, or the place where ScrollHold holds it, and
// scrolling stays native. With a reduced-motion preference it
// stays put. The page's styles hide the header logo until then.
// With `usesScrollTrigger`, GSAP follows the scroll, and on touch screens also does the
// scrolling itself, so the page and the wordmark move in the same frame.
export default function ShrinkingWordmark({
  className,
  usesScrollTrigger = false,
}: ShrinkingWordmarkProps) {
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
    // How much of the way is on screen, from 0 to 1. Trails the scroll while gliding.
    let shown: number | null = null;
    let frame = 0;
    let previousFrameTime = 0;

    // How much of the way the page is scrolled, from 0 to 1.
    const getScrolled = () =>
      Math.min(Math.max(window.scrollY / distance, 0), 1);

    const reset = () => {
      moving.removeAttribute("style");
      logo.style.visibility = "";
      header.style.background = "";
    };

    const render = (way: number) => {
      // Eases out, so the wordmark settles into the header rather than stopping dead.
      const progress = 1 - (1 - way) ** 2;
      const hasLanded = way === 1;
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

    const glide = (frameTime: number) => {
      const target = getScrolled();
      const current = shown ?? target;
      const elapsed = Math.max(frameTime - previousFrameTime, 0);
      const next =
        Math.abs(target - current) < 0.01
          ? target
          : current + (target - current) * (1 - Math.exp(-elapsed / SETTLE_MS));

      shown = next;
      previousFrameTime = frameTime;
      render(next);
      frame = next === target ? 0 : requestAnimationFrame(glide);
    };

    const follow = () => {
      if (frame === 0 && shown !== null) {
        previousFrameTime = performance.now();
        frame = requestAnimationFrame(glide);
      }
    };

    const trigger = usesScrollTrigger
      ? ScrollTrigger.create({
          start: 0,
          end: () => Math.max(distance, 1),
          onUpdate: ({progress}) => {
            if (motion.matches && distance > 0) {
              render(progress);
            }
          },
        })
      : null;

    // Only on screens that are touch alone, and never against a reduced-motion preference.
    const syncScrolling = () => {
      if (usesScrollTrigger) {
        ScrollTrigger.normalizeScroll(
          motion.matches && ScrollTrigger.isTouch === 1,
        );
      }
    };

    const update = () => {
      if (!motion.matches || distance <= 0) {
        cancelAnimationFrame(frame);
        frame = 0;
        shown = null;
        reset();
        return;
      }
      if (trigger) {
        render(getScrolled());
        return;
      }
      // The first time, straight to where the page already is. Later, such as when a
      // phone's toolbar resizes the window mid-swipe, carry on from what is on screen.
      shown ??= getScrolled();
      render(shown);
      follow();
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
      trigger?.refresh();
      update();
    };

    const observer = new ResizeObserver(measure);

    observer.observe(document.body);
    observer.observe(wordmark);
    window.addEventListener("resize", measure);
    if (!trigger) {
      window.addEventListener("scroll", follow, {passive: true});
    }
    motion.addEventListener("change", measure);
    motion.addEventListener("change", syncScrolling);
    syncScrolling();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", follow);
      motion.removeEventListener("change", measure);
      motion.removeEventListener("change", syncScrolling);
      trigger?.kill();
      if (usesScrollTrigger) {
        ScrollTrigger.normalizeScroll(false);
      }
      reset();
    };
  }, [usesScrollTrigger]);

  return (
    <div ref={ref} className={`${styles.wordmark} ${className}`}>
      <div ref={movingRef} className={styles.moving}>
        <Logo className={styles.image} />
      </div>
    </div>
  );
}
