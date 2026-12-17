import Image from "next/image";
import styles from "./backdrop.module.scss";
import {FULL_PHOTOS} from "./settings";
import type {BackgroundId} from "./settings";

// THROWAWAY: background directions for the /newsletter3 review panel. Pure
// decoration, so everything here is aria-hidden. Delete the ones not chosen.

const PHOTOS = [
  {n: 1, left: -3, top: 2, width: 15, rotate: -9},
  {n: 3, left: 80, top: 3, width: 14, rotate: 8},
  {n: 4, left: -3, top: 33, width: 13, rotate: 7},
  {n: 5, left: 88, top: 38, width: 14, rotate: -7},
  {n: 10, left: -2, top: 60, width: 12, rotate: -5},
  {n: 6, left: 9, top: 76, width: 13, rotate: -6},
  {n: 7, left: 76, top: 72, width: 14, rotate: 6},
  {n: 9, left: 45, top: 86, width: 12, rotate: 4},
  {n: 11, left: 88, top: 17, width: 11, rotate: 9},
  {n: 13, left: 89, top: 86, width: 12, rotate: -9},
] as const;

// Big sticker dots over the halftone: left %, top %, size px, grey.
const STICKERS = [
  [6, 12, 44, "#141414"],
  [18, 40, 26, "#777"],
  [10, 78, 36, "#bbb"],
  [30, 6, 22, "#bbb"],
  [26, 90, 30, "#141414"],
  [70, 8, 34, "#777"],
  [86, 28, 46, "#141414"],
  [93, 56, 24, "#bbb"],
  [80, 84, 40, "#777"],
  [62, 94, 22, "#141414"],
  [48, 3, 28, "#bbb"],
  [3, 50, 30, "#141414"],
] as const;

function starburst(cx: number, cy: number, inner: number, outer: number) {
  const points = Array.from({length: 40}, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    // A little irregularity so it reads as drawn by hand.
    const radius = (i % 2 ? inner : outer) * (1 + 0.12 * Math.sin(i * 7.3));

    return `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
  });

  return `M${points.join("L")}Z`;
}

function spiral(cx: number, cy: number, turns: number, maxRadius: number) {
  const steps = turns * 40;
  const points = Array.from({length: steps + 1}, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    const radius = (i / steps) * maxRadius;

    return `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
  });

  return `M${points.join("L")}`;
}

const ZIGZAG = `M650,560 ${Array.from({length: 12}, (_, i) => `L${680 + i * 30},${i % 2 ? 560 : 640}`).join(" ")}`;

export default function Backdrop({
  kind,
  word,
  photo,
}: {
  kind: BackgroundId;
  word: string;
  photo: number;
}) {
  const fullPhoto = FULL_PHOTOS.find(({n}) => n === photo) ?? FULL_PHOTOS[0];

  if (kind === "none") {
    return null;
  }

  return (
    <div className={styles.backdrop} data-kind={kind} aria-hidden="true">
      {kind === "board" && (
        <>
          <span className={`${styles.strip} ${styles.stripLeft}`} />
          <span className={`${styles.strip} ${styles.stripRight}`} />
          <span className={`${styles.cross} ${styles.crossTop}`} />
          <span className={`${styles.cross} ${styles.crossBottom}`} />
        </>
      )}
      {kind === "collage" &&
        PHOTOS.map(({n, left, top, width, rotate}) => (
          <div
            key={n}
            className={styles.pin}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              "--w": width,
              transform: `rotate(${rotate}deg)`,
            } as React.CSSProperties}
          >
            <Image
              className={styles.photo}
              src={`/images/newsletter/newsletter-${n}.jpg`}
              width={2400}
              height={3272}
              alt=""
              sizes="(min-width: 900px) 15vw, 30vw"
            />
            <span className={styles.tape} />
          </div>
        ))}
      {kind === "dots" &&
        STICKERS.map(([left, top, size, tone]) => (
          <span
            key={`${left}-${top}`}
            className={styles.sticker}
            style={{left: `${left}%`, top: `${top}%`, width: size, background: tone}}
          />
        ))}
      {kind === "scribble" && (
        <svg
          className={styles.scribble}
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid slice"
        >
          <path d={starburst(330, 340, 170, 300)} />
          <ellipse cx="330" cy="340" rx="360" ry="290" />
          <path d={ZIGZAG} />
          <path d={spiral(850, 170, 3, 95)} />
        </svg>
      )}
      {kind === "photo" && (
        <Image
          className={styles.fullPhoto}
          src={`/images/newsletter/newsletter-${fullPhoto.n}.jpg`}
          alt=""
          fill
          sizes="100vw"
          style={{objectPosition: fullPhoto.position}}
        />
      )}
      {kind === "type" &&
        Array.from({length: 7}, (_, row) => (
          <div
            key={row}
            className={`${styles.typeRow} ${row % 2 ? styles.typeFilled : ""}`}
            style={{"--row": row} as React.CSSProperties}
          >
            <span>{Array.from({length: 8}, () => word).join(" ")}</span>
          </div>
        ))}
    </div>
  );
}
