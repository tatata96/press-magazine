import type {CSSProperties} from "react";
import type {HeadlineFont} from "./headline-fonts";
import {getPhraseDelay} from "./intro-timeline";
import styles from "./map.module.scss";

type MapHeadlineProps = {
  phrases: string[];
  font: HeadlineFont;
  // Multiplies the type size; 1 is the designed size.
  scale?: number;
};

// The sentence about the magazine, broken into phrases that the map places one by one.
export default function MapHeadline({
  phrases,
  font,
  scale = 1,
}: MapHeadlineProps) {
  const style: CSSProperties & Record<"--scale", number> = {"--scale": scale};

  return (
    <h1 className={`${styles.headline} ${styles[font]}`} style={style}>
      {phrases.map((phrase, index) => (
        // The space keeps the phrases apart when the heading is read as one.
        <span
          key={phrase}
          style={{animationDelay: `${getPhraseDelay(index)}s`}}
        >
          {phrase}{" "}
        </span>
      ))}
    </h1>
  );
}
