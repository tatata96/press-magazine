import type {CSSProperties} from "react";
import {getTranslations} from "next-intl/server";
import styles from "./art-words.module.scss";

// Placeholder topics, to be confirmed with the editors.
const LINES = [
  ["culture", "art", "photography"],
  ["music", "fashion", "city"],
] as const;

// Topic labels that wipe in and out, in a line above the card and one below it.
export default async function ArtWords() {
  const t = await getTranslations("NewsletterPage.topics");

  return LINES.map((topics, line) => (
    <div key={line} className={`${styles.line} type-mono`}>
      {topics.map((topic, index) => {
        // Words start one after another, not all together.
        const style: CSSProperties & Record<"--delay", string> = {
          "--delay": `${(index * 2 + line) * 0.25}s`,
        };

        return (
          <span key={topic} className={styles.word} style={style}>
            {t(topic)}
          </span>
        );
      })}
    </div>
  ));
}
