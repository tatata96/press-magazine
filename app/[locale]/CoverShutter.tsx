"use client";

import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {useEffect, useRef} from "react";
import type {ReactNode} from "react";
import styles from "./cover-home.module.scss";

gsap.registerPlugin(ScrollTrigger);

// Between the cover's closing edge and the photos that follow it up.
const GAP_PX = 64;
// How far the cover moves up for each pixel scrolled while it closes, from 0 (stays put)
// to under 1. Higher takes longer to close, and ends higher on the screen.
const DRIFT = 0.5;
// Less on phones, where more drift carries the cover up over PRESS and takes longer.
const PHONE_DRIFT = 0.15;
// How far through the scroll the cover is fully closed, from 0 to 1. PRESS lands at 1, so
// the rest of the way is its own. Lower makes the cover disappear sooner.
const CLOSED_BY = 0.55;
// Phones close the cover all the way through instead. Its edge then rises at the speed of
// the photos under it; closing sooner would open a blank space to scroll through.
const PHONE_CLOSED_BY = 1;

type CoverShutterProps = {
  children: ReactNode;
  className: string;
};

// Holds the first screen while scrolling closes the cover (`data-cover`) from
// the bottom up and drifts it upwards, with the next section's photos rising under it.
// The styles do the holding; with a reduced-motion preference there is none.
export default function CoverShutter({children, className}: CoverShutterProps) {
  const heldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const held = heldRef.current;
    const track = held?.parentElement;
    const cover = held?.querySelector<HTMLElement>("[data-cover]");

    if (!held || !track || !cover) {
      return;
    }

    const phone = window.matchMedia("(max-width: 767px)");
    const getDrift = () => (phone.matches ? PHONE_DRIFT : DRIFT);
    // How far the first screen is held, which is also where PRESS lands.
    const getTravel = () => cover.offsetHeight / (1 - getDrift());

    const getClosedBy = () => (phone.matches ? PHONE_CLOSED_BY : CLOSED_BY);

    const close = (progress: number) => {
      const isHeld = getComputedStyle(held).position === "sticky";

      cover.style.setProperty("--closed", String(isHeld ? Math.min(progress / getClosedBy(), 1) : 0));
      cover.style.translate = isHeld
        ? `0 ${-progress * getTravel() * getDrift()}px`
        : "";
      cover.style.visibility = isHeld && progress >= getClosedBy() ? "hidden" : "";
    };

    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => Math.max(track.offsetHeight - held.offsetHeight, 1),
      onUpdate: ({progress}) => close(progress),
      onRefresh: ({progress}) => close(progress),
    });

    const next = track.nextElementSibling;
    const content = next?.firstElementChild;

    // Holds the screen while the cover closes, and draws the next section up so its photos start just under the edge.
    const arrange = () => {
      if (!(next instanceof HTMLElement) || !content) {
        return;
      }
      if (getComputedStyle(held).position !== "sticky") {
        track.style.height = "";
        next.style.marginTop = "";
        trigger.refresh();
        return;
      }
      // Measured where the cover rests. The refresh below puts the drift back.
      cover.style.translate = "";

      const travel = getTravel();
      const coverTop =
        cover.getBoundingClientRect().top - held.getBoundingClientRect().top;
      const photos = Array.from(content.querySelectorAll("figure"), (photo) =>
        photo.getBoundingClientRect(),
      );
      const photosTop =
        Math.min(...photos.map(({top}) => top)) -
        content.getBoundingClientRect().top;

      track.style.height = `${held.offsetHeight + travel}px`;
      // Where the photos start, from the top of the held screen.
      const startTop = coverTop + cover.offsetHeight + GAP_PX;

      next.style.marginTop = `${startTop - held.offsetHeight - travel - photosTop}px`;
      trigger.refresh();
    };

    const observer = new ResizeObserver(arrange);

    observer.observe(held);
    observer.observe(cover);

    if (content) {
      observer.observe(content);
    }

    return () => {
      observer.disconnect();
      trigger.kill();
      track.style.height = "";

      if (next instanceof HTMLElement) {
        next.style.marginTop = "";
      }
    };
  }, []);

  return (
    <div className={styles.track}>
      <div ref={heldRef} className={className} data-shutter>
        {children}
      </div>
    </div>
  );
}
