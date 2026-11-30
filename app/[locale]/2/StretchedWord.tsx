import {useLocale} from "next-intl";
import styles from "./poster.module.scss";

// SVG units: every word is drawn 1000 wide with capitals 100 tall, then the drawing is
// stretched to its box.
const WIDTH = 1000;
const CAP_HEIGHT = 100;
// Pressed capitals are about 0.784em tall.
const PRESSED_CAP_RATIO = 0.784;
// Round letters reach slightly past the capital height and the baseline.
const OVERSHOOT = 2;
// Extra room for capitals with marks above or below.
const MARK_ABOVE_SPACE = 22;
const MARK_BELOW_SPACE = 20;
const MARK_ABOVE = /[ÂÎÛĞİÖÜ]/;
const MARK_BELOW = /[ÇŞ]/;

// One word filling the whole width and height of its positioned parent.
export default function StretchedWord({
  children,
  capRatio = PRESSED_CAP_RATIO,
  markAboveSpace = MARK_ABOVE_SPACE,
}: {
  children: string;
  // The height of the typeface's capitals, in ems.
  capRatio?: number;
  // The room its marks above capitals need, in the drawing's units.
  markAboveSpace?: number;
}) {
  // Capitalised here, not in CSS, so the room for marks matches what is drawn.
  const capitals = children.toLocaleUpperCase(useLocale());
  const top = OVERSHOOT + (MARK_ABOVE.test(capitals) ? markAboveSpace : 0);
  const bottom =
    OVERSHOOT + (MARK_BELOW.test(capitals) ? MARK_BELOW_SPACE : 0);

  return (
    <>
      <span className={styles.visuallyHidden}>{children}</span>
      <svg
        className={styles.word}
        viewBox={`0 ${-CAP_HEIGHT - top} ${WIDTH} ${top + CAP_HEIGHT + bottom}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <text
          x="0"
          y="0"
          fontSize={CAP_HEIGHT / capRatio}
          textLength={WIDTH}
          lengthAdjust="spacingAndGlyphs"
        >
          {capitals}
        </text>
      </svg>
    </>
  );
}
