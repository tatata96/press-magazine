import type {CSSProperties} from "react";
import {getNoise} from "./noise";
import PhotoWindow from "./PhotoWindow";
import styles from "./newsletter.module.scss";

// The newsletter photos the home page does not already use.
const PHOTOS = [2, 4, 6, 7, 8, 12, 13];

// Ten columns (see newsletter.module.scss). The photos take the second and third from each
// side; the boxes share the rest, outer columns first so they frame the cover.
const COLUMNS = 10;
const BOX_COLUMNS = [0, 9, 3, 4, 5, 6, 0];
const SEED = 1;
// One row of the eight the art is divided into, as a percentage of its height.
const ROW = 12.5;

type BoxStyle = CSSProperties & Record<`--${string}`, string | number>;

// Where a box rests, and where each of its two edges travels to and back, on separate clocks.
// It rests until the page has arrived, then moves off from there.
function getBoxStyle(index: number, column: number): BoxStyle {
  const height = ROW * (getNoise(index, SEED + 1) < 0.6 ? 1.5 : 2.5);
  // Boxes sharing a column start in opposite halves.
  const isLower = (index % 2 === 1) !== index >= new Set(BOX_COLUMNS).size;
  const top =
    (isLower ? 58 : 8) + (getNoise(index, SEED + 2) - 0.5) * ROW * 2;
  const bottom = 100 - top - height;
  const reach = ROW * (1.4 + getNoise(index, SEED + 3) * 1.6);
  const topWay = getNoise(index, SEED + 6) < 0.5 ? -1 : 1;
  const bottomWay = getNoise(index, SEED + 7) < 0.5 ? -1 : 1;

  return {
    left: `${(column / COLUMNS) * 100}%`,
    width: `${100 / COLUMNS}%`,
    "--top": `${top}%`,
    "--top-to": `${top + topWay * reach}%`,
    "--bottom": `${bottom}%`,
    "--bottom-to": `${bottom + bottomWay * reach}%`,
    "--top-time": `${3.5 + getNoise(index, SEED + 4) * 4}s`,
    "--bottom-time": `${3 + getNoise(index, SEED + 5) * 4.5}s`,
  };
}

// Black boxes that stretch and shrink, and two photos that open and close.
export default function NewsletterArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      {BOX_COLUMNS.map((column, index) => (
        <span
          key={index}
          className={styles.box}
          // Narrow screens give the outer three columns on each side to the photos.
          data-outer={column < 3 || column >= COLUMNS - 3}
          style={getBoxStyle(index, column)}
        />
      ))}
      <PhotoWindow side="left" photos={PHOTOS} start={0} />
      <PhotoWindow
        side="right"
        photos={PHOTOS}
        start={Math.ceil(PHOTOS.length / 2)}
      />
    </div>
  );
}
