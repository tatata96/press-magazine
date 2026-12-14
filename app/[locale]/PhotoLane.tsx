"use client";

import Image from "next/image";
import {Fragment, useRef, useState} from "react";
import type {CSSProperties} from "react";
import CoverSheen from "@/app/components/cover/CoverSheen";
import {getEntranceOrder} from "./entrance-order";
import {HOME_PHOTOS} from "./home-photos";
import styles from "./photo-lane.module.scss";
import {useScrollPush} from "./useScrollPush";

// The release note stands halfway along the photos.
const PHOTOS_BEFORE_NOTE = Math.ceil(HOME_PHOTOS.length / 2);
// The loop needs a second set of photos to follow the first off the screen.
const SETS = [0, 1];

type PageStyle = CSSProperties & Record<`--${string}`, number>;

function getImageStyle(index: number): PageStyle {
  return {"--order": getEntranceOrder(index, HOME_PHOTOS.length)};
}

type PhotoLaneProps = {
  releaseNote: string;
  pauseLabel: string;
  playLabel: string;
};

// A row of photos and the release note that moves from right to left in a loop, and
// along with the visitor's sideways swipes on it. With a reduced-motion preference it
// stands still.
export default function PhotoLane({
  releaseNote,
  pauseLabel,
  playLabel,
}: PhotoLaneProps) {
  const [isPaused, setPaused] = useState(false);
  const laneRef = useRef<HTMLDivElement>(null);
  const style: PageStyle = {"--before-note": PHOTOS_BEFORE_NOTE};

  useScrollPush(laneRef);

  return (
    <div
      ref={laneRef}
      className={styles.lane}
      style={style}
      data-paused={isPaused}
    >
      <div className={styles.photos}>
        {SETS.map((set) => (
          <div
            key={set}
            data-loop
            className={`${styles.group} ${set > 0 ? styles.copy : ""}`}
            aria-hidden={set > 0 || undefined}
          >
            {HOME_PHOTOS.map(({src, share, followSeconds}, index) => (
              <Fragment key={src}>
                {index === PHOTOS_BEFORE_NOTE && (
                  <p className={styles.note}>{releaseNote}</p>
                )}
                <div className={styles.slot}>
                  {/* Light and vertical drift that follow a mouse. */}
                  <CoverSheen share={share} followSeconds={followSeconds}>
                    <figure
                      className={styles.image}
                      style={getImageStyle(index)}
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 20vw, 60vw"
                        loading="eager"
                      />
                    </figure>
                  </CoverSheen>
                </div>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        className={styles.pause}
        aria-label={isPaused ? playLabel : pauseLabel}
        onClick={() => setPaused((current) => !current)}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d={isPaused ? "M2 1L11 6L2 11Z" : "M2 1H5V11H2ZM7 1H10V11H7Z"} />
        </svg>
      </button>
    </div>
  );
}
