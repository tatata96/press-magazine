import type {CSSProperties} from "react";
import styles from "./reveal-text.module.scss";

type WordStyle = CSSProperties & Record<"--index", number>;

// Splits text into words that turn from gray to black one after another as the
// surrounding ScrollHold's `--hold-progress` goes from 0 to 1. Without that
// property (no hold, reduced motion) the words are simply black.
export default function RevealText({text}: {text: string}) {
  const words = text.split(/\s+/).filter(Boolean);
  const style: CSSProperties & Record<"--count", number> = {
    "--count": words.length,
  };

  return (
    <span className={styles.text} style={style}>
      {words.map((word, index) => {
        const wordStyle: WordStyle = {"--index": index};

        return (
          <span key={index}>
            <span className={styles.word} style={wordStyle}>
              {word}
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </span>
  );
}
