import type {CSSProperties, ReactNode} from "react";
import {BLOCK_COLUMNS, getShapeOrder} from "./entrance";
import {getNoise} from "./noise";
import PhotoWindow from "./PhotoWindow";
import styles from "./newsletter.module.scss";

// Ten columns (see newsletter.module.scss). The photos take the second and third from each
// side; the boxes share the rest, outer columns first so they frame the cover.
const COLUMNS = 10;
const SEED = 1;
// One row of the eight the art is divided into, as a percentage of its height.
const ROW = 12.5;

type BoxStyle = CSSProperties & Record<`--${string}`, string | number>;

// Where a box rests, and where each of its two edges travels to and back, on separate clocks.
// It rests until the page has arrived, then moves off from there.
function getBoxStyle(index: number, column: number): BoxStyle {
  const height = ROW * (getNoise(index, SEED + 1) < 0.6 ? 1.5 : 2.5);
  // Boxes sharing a column start in opposite halves.
  const isLower = (index % 2 === 1) !== index >= new Set(BLOCK_COLUMNS).size;
  const top =
    (isLower ? 58 : 8) + (getNoise(index, SEED + 2) - 0.5) * ROW * 2;
  const bottom = 100 - top - height;
  const reach = ROW * (1.4 + getNoise(index, SEED + 3) * 1.6);
  const topWay = getNoise(index, SEED + 6) < 0.5 ? -1 : 1;
  const bottomWay = getNoise(index, SEED + 7) < 0.5 ? -1 : 1;

  return {
    "--order": getShapeOrder(index),
    // Stretching in, it grows from the edge nearer to it.
    "--grow-from": isLower ? "100% 0 0" : "0 0 100%",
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

// Black boxes that stretch and shrink, and two shapes that show photos.
export default function NewsletterArt({children}: {children: ReactNode}) {
  return (
    <div className={styles.art} aria-hidden="true">
      {BLOCK_COLUMNS.map((column, index) => (
        <span
          key={index}
          className={styles.box}
          style={getBoxStyle(index, column)}
        />
      ))}
      <PhotoWindow side="left" photos={[2, 4]} order={getShapeOrder(7)} />
      <PhotoWindow side="right" photos={[8, 12]} order={getShapeOrder(8)} />
      {children}
    </div>
  );
}
