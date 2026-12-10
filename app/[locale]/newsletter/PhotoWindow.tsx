"use client";

import {useState} from "react";
import type {CSSProperties} from "react";
import Image from "next/image";
import {getNoise} from "./noise";
import styles from "./newsletter.module.scss";

type Props = {
  side: "left" | "right";
  photos: number[];
  // Where in the list this window begins, so the two never show the same photo.
  start: number;
};

type TurnStyle = CSSProperties &
  Record<"--at" | "--open-from" | "--shut-to", number>;

// A photo that opens and closes by its height. Each turn it sits a little higher or lower,
// and opens and closes from its top or bottom edge.
function getPhotoSrc(photo: number): string {
  return `/images/newsletter/newsletter-${photo}.jpg`;
}

export default function PhotoWindow({side, photos, start}: Props) {
  const [turn, setTurn] = useState(0);
  const current = photos[(start + turn) % photos.length];
  const next = photos[(start + turn + 1) % photos.length];
  const seed = side === "left" ? 3 : 53;
  const turnStyle: TurnStyle = {
    "--at": getNoise(turn, seed),
    // 0 is the top edge and 1 the bottom, so the photo only ever moves one way.
    "--open-from": Math.round(getNoise(turn, seed + 1)),
    "--shut-to": Math.round(getNoise(turn, seed + 2)),
  };

  return (
    <div className={styles.window} data-side={side}>
      {/* A new element each turn, so the animation starts again from closed. */}
      <div
        key={turn}
        className={styles.view}
        style={turnStyle}
        data-first={turn === 0}
        onAnimationEnd={() => setTurn((count) => count + 1)}
      >
        <Image
          src={getPhotoSrc(current)}
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1024px) 20vw, 30vw"
        />
      </div>
      {/* The next photo, loaded out of sight. */}
      {next !== current && (
        <div className={styles.preload}>
          <Image
            src={getPhotoSrc(next)}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 1024px) 20vw, 30vw"
          />
        </div>
      )}
    </div>
  );
}
