import type {Metadata} from "next";
import {Fragment} from "react";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import NewsletterForm from "../newsletter/NewsletterForm";
import Newsletter4Stage from "./Newsletter4Stage";
import ArtLayer from "./ArtLayer";
import styles from "./newsletter4.module.scss";

// Design exploration (alternative 1, "Flyer"): a printed sheet with dense small
// print as texture, a big cropped headline, and the form set
// straight onto the sheet, taped down. Reuses the newsletter form unchanged.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");

  return {
    ...getPageMetadata({
      title: t("metaTitle"),
      description: t("metaDescription"),
      path: "/newsletter4",
    }),
    // An unfinished alternative: keep it out of search until it replaces /newsletter.
    robots: {index: false, follow: false},
  };
}

// Short single words are spread letter by letter so their line still reaches
// both edges of the block.
const SPREAD_MAX = 5;
const LINE_COUNT = 4;

// Splits the words into lines of similar character length, in order.
function splitIntoLines(words: string[]): string[][] {
  const target = words.join(" ").length / Math.min(LINE_COUNT, words.length);
  const lines: string[][] = [];

  words.forEach((word) => {
    const current = lines[lines.length - 1];
    const currentLength = current ? current.join(" ").length : 0;

    if (current && currentLength + 1 + word.length <= target + 1) {
      current.push(word);
    } else {
      lines.push([word]);
    }
  });

  return lines;
}

export default async function Newsletter4Page() {
  const t = await getTranslations("NewsletterPage");
  const locale = await getLocale();
  const words = t("lead").split(" ");

  return (
    <Newsletter4Stage>
      <div className={styles.flyer}>
        <span
          className={`${styles.tape} ${styles.tapeTop}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.tape} ${styles.tapeLeft}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.tape} ${styles.tapeRight}`}
          aria-hidden="true"
        />
        <span className={`${styles.tape} ${styles.foil}`} aria-hidden="true" />
        <div className={styles.sheet}>
          <div className={styles.body}>
            <div className={styles.intro}>
              <div className={styles.titleWrap}>
                <h1 className={styles.headline}>
                  {splitIntoLines(words).map((line, index) => (
                    <Fragment key={`${line.join(" ")}-${index}`}>
                      {index > 0 && " "}
                      <span className={styles.line}>
                        {line.map((word, wordIndex) => (
                          <Fragment key={`${word}-${wordIndex}`}>
                            {wordIndex > 0 && " "}
                            <span className={styles.word}>
                              {line.length === 1 && word.length <= SPREAD_MAX
                                ? Array.from(word, (letter, letterIndex) => (
                                    <span key={letterIndex}>{letter}</span>
                                  ))
                                : word}
                            </span>
                          </Fragment>
                        ))}
                      </span>
                    </Fragment>
                  ))}
                </h1>
              </div>
            </div>
            <div className={styles.formWrap}>
              <NewsletterForm countries={getCountryOptions(locale)} />
            </div>
          </div>
          <ArtLayer />
        </div>
      </div>
    </Newsletter4Stage>
  );
}
