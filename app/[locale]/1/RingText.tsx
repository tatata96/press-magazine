import {useId} from "react";
import styles from "./map.module.scss";

// SVG units. The circle's circumference is where the letters stand.
const RADIUS = 82;
const CIRCUMFERENCE = Math.round(2 * Math.PI * RADIUS);
// The most characters that go once around the circle; a longer phrase appears only once.
const CHARACTERS_PER_TURN = 46;
// Type size, and the room a capital takes as a share of it.
const MAX_FONT_SIZE = 24;
const CHARACTER_WIDTH = 0.62;
// Spaces that do not collapse, so the gap also survives where the circle closes.
const SEPARATOR = " • ";

// A phrase repeated around a circle. Decorative; the caller names it.
export default function RingText({children}: {children: string}) {
  const pathId = useId();
  const phrase = `${children}${SEPARATOR}`;
  const repeats = Math.max(1, Math.floor(CHARACTERS_PER_TURN / phrase.length));
  // As large as fits the circle, up to the maximum.
  const fontSize = Math.min(
    MAX_FONT_SIZE,
    CIRCUMFERENCE / (phrase.length * repeats * CHARACTER_WIDTH),
  );

  return (
    <svg className={styles.ring} viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="100" />
      <path
        id={pathId}
        d={`M100 ${100 - RADIUS}a${RADIUS} ${RADIUS} 0 1 1 0 ${2 * RADIUS}a${RADIUS} ${RADIUS} 0 1 1 0 ${-2 * RADIUS}`}
      />
      <text style={{fontSize}}>
        <textPath href={`#${pathId}`} textLength={CIRCUMFERENCE}>
          {phrase.repeat(repeats)}
        </textPath>
      </text>
    </svg>
  );
}
