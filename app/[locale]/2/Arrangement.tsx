import Image from "next/image";
import type {CSSProperties} from "react";
import Envelope from "@/app/components/envelope/Envelope";
import {Link} from "@/i18n/navigation";
import type {CellId, Layout, MenuId, Row, Screen} from "./layouts";
import {PHOTO_FOCUS} from "./options";
import type {WORD_FONTS} from "./options";
import poster from "./poster.module.scss";
import type {PosterContent} from "./poster-content";
import styles from "./studio.module.scss";
import StretchedWord from "./StretchedWord";

const MENU_PATHS: Record<MenuId, string> = {
  about: "/about",
  newsletter: "/newsletter",
  shop: "/subscribe",
  account: "/account",
};

function isMenuId(id: CellId): id is MenuId {
  return id in MENU_PATHS;
}

type CellStyle = CSSProperties & Record<`--${string}`, number>;

type ArrangementProps = {
  rows: Row[];
  screen: Screen;
  content: PosterContent;
  darkWords: Layout["darkWords"];
  wordFont: (typeof WORD_FONTS)[number];
  photo: string;
};

// One screen size's rows of cells.
export default function Arrangement({
  rows,
  screen,
  content,
  darkWords,
  wordFont,
  photo,
}: ArrangementProps) {
  // Cells count in reading order, which sets when each makes its entrance.
  const order = rows.flatMap((row) => row.cells.map(({id}) => id));

  function renderContents(id: Exclude<CellId, MenuId>) {
    if (id === "envelope") {
      return (
        <span className={styles.envelope}>
          <Envelope />
        </span>
      );
    }

    if (id === "statement") {
      return (
        <p className={`${poster.bar} ${poster.barText}`}>{content.statement}</p>
      );
    }

    if (id === "photo") {
      return (
        <Image
          className={styles.photo}
          src={photo}
          alt=""
          fill
          sizes="(min-width: 768px) 30vw, 50vw"
          loading="eager"
          style={{objectPosition: PHOTO_FOCUS[photo]}}
        />
      );
    }

    // The marks are drawn as masks, so they take the chosen colour.
    return (
      <span className={styles[id]} role="img" aria-label={content.logoAlt} />
    );
  }

  return (
    <div className={`${styles.arrangement} ${styles[screen]}`}>
      {rows.map((row) => (
        <div
          key={row.cells.map(({id}) => id).join("-")}
          className={`${styles.row} ${row.grow === 0 ? styles.fitted : ""}`}
          style={{flexGrow: row.grow}}
        >
          {row.cells.map(({id, grow}) => {
            const style: CellStyle = {
              flexGrow: grow,
              "--order": order.indexOf(id),
            };

            if (isMenuId(id)) {
              const tone = darkWords.includes(id)
                ? styles.dark
                : styles.light;

              return (
                <Link
                  key={id}
                  href={MENU_PATHS[id]}
                  className={`${poster.row} ${styles.cell} ${tone}`}
                  style={style}
                >
                  <StretchedWord
                    capRatio={wordFont.capRatio}
                    markAboveSpace={wordFont.markAboveSpace}
                  >
                    {content.menu[id]}
                  </StretchedWord>
                </Link>
              );
            }

            return (
              <div
                key={id}
                className={`${styles.cell} ${styles.piece}`}
                style={style}
              >
                {renderContents(id)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
