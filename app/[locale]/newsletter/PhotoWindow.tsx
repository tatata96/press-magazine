import type {CSSProperties} from "react";
import Image from "next/image";
import styles from "./newsletter.module.scss";

type Props = {
  side: "left" | "right";
  photos: [number, number];
  // Its turn to appear.
  order: number;
};

// A shape that opens and closes, showing one photo, black, the other photo, black, and
// round again. It changes while it is shut, all in CSS so it does not wait for scripts.
export default function PhotoWindow({side, photos, order}: Props) {
  // Where the shape sits, from the top (0) to the bottom (1) of the room there is.
  const style: CSSProperties &
    Record<"--at" | "--order" | "--grow-from", string | number> = {
    "--grow-from": side === "left" ? "100% 0 0" : "0 0 100%",
    "--order": order,
    "--at": side === "left" ? 0.65 : 0.3,
  };

  return (
    <div className={styles.window} data-side={side} style={style}>
      <div className={styles.view}>
        {photos.map((photo) => (
          <Image
            key={photo}
            src={`/images/newsletter/newsletter-${photo}.jpg`}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 1024px) 20vw, 30vw"
          />
        ))}
      </div>
    </div>
  );
}
