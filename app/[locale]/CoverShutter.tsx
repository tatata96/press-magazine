"use client";

import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {useEffect, useRef} from "react";
import type {ReactNode} from "react";
import {coverTuning} from "./cover-tuning";
import styles from "./cover-home.module.scss";

gsap.registerPlugin(ScrollTrigger);

// Phones close the cover all the way through. Its edge then rises at the speed of the
// photos under it; closing sooner would open a blank space to scroll through.
const PHONE_CLOSED_BY = 1;

// Closing is linear with the scroll until `snapFrom`, then the rest happens in a quick ease-out.
const withSnap = (closing: number) => {
  const {snapFrom, snapPower} = coverTuning;

  if (closing <= snapFrom) {
    return closing;
  }
  const t = (closing - snapFrom) / (1 - snapFrom);

  return snapFrom + (1 - snapFrom) * (1 - (1 - t) ** snapPower);
};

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
    // How far the cover moves up for each pixel scrolled. It is set so the closed line rests
    // `gap` below the header's logo, which is also `gap` above the photos that reach it.
    let drift = 0;
    const getDrift = () => drift;
    const measureDrift = () => {
      const logo = document.querySelector("header img");
      const header = logo?.closest("header");
      const logoBottom =
        logo && header
          ? logo.getBoundingClientRect().bottom - header.getBoundingClientRect().bottom
          : 0;
      // Where the line should rest, from the top of the held screen (just under the header).
      const lineTop = logoBottom + coverTuning.gap;
      const distance = Math.max(cover.offsetTop - lineTop, 0);

      drift = Math.min(distance / (distance + cover.offsetHeight), 0.9);
    };
    // How far the first screen is held, which is also where PRESS lands.
    const getTravel = () => cover.offsetHeight / (1 - getDrift());

    const getClosedBy = () => (phone.matches ? PHONE_CLOSED_BY : coverTuning.closedBy);

    // Extra scroll after the cover has closed: the line stays, then narrows to nothing.
    const getLineScroll = () => coverTuning.lineHold + coverTuning.lineShrink;

    const close = (progress: number) => {
      const isHeld = getComputedStyle(held).position === "sticky";
      const travel = getTravel();
      const scrolled = progress * (travel + getLineScroll());
      const closedAt = travel * getClosedBy();
      const shrinkFrom = closedAt + coverTuning.lineHold;
      const line = Math.min(Math.max((scrolled - shrinkFrom) / Math.max(coverTuning.lineShrink, 1), 0), 1);

      cover.style.setProperty("--closed", String(isHeld ? withSnap(Math.min(scrolled / closedAt, 1)) : 0));
      // Once closed, only the line is left: the clip's allowance would still show the image's outline.
      cover.toggleAttribute("data-shut", isHeld && scrolled >= closedAt);
      cover.style.setProperty("--line", String(isHeld ? 1 - line : 1));
      // The cover drifts while it closes, then the line stays put while the photos pass under it.
      cover.style.translate = isHeld
        ? `0 ${-Math.min(scrolled, travel) * getDrift()}px`
        : "";
      cover.style.visibility = isHeld && line >= 1 ? "hidden" : "";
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
      measureDrift();

      const travel = getTravel();
      const coverTop =
        cover.getBoundingClientRect().top - held.getBoundingClientRect().top;
      const photos = Array.from(content.querySelectorAll("figure"), (photo) =>
        photo.getBoundingClientRect(),
      );
      const photosTop =
        Math.min(...photos.map(({top}) => top)) -
        content.getBoundingClientRect().top;

      const lineScroll = getLineScroll();

      track.style.height = `${held.offsetHeight + travel + lineScroll}px`;
      // Where the photos start, from the top of the held screen.
      const startTop = coverTop + cover.offsetHeight + coverTuning.gap;

      next.style.marginTop = `${startTop - held.offsetHeight - travel - lineScroll - photosTop}px`;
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
