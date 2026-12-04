import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {Fragment} from "react";
import type {CSSProperties} from "react";
import CoverSheen from "@/app/components/cover/CoverSheen";
import {Link} from "@/i18n/navigation";
import {getPageMetadata} from "@/lib/seo";
import {HOME_PHOTOS} from "../home-photos";
import homeStyles from "../home.module.scss";
import PhotoLane from "../PhotoLane";
import ScrollHold from "../ScrollHold";
import ShrinkingWordmark from "../ShrinkingWordmark";
import CoverShutter from "./CoverShutter";
import styles from "./page.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const metadata = await getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/3",
    absoluteTitle: true,
  });

  // A trial home page design, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

const PAGE_STYLE: CSSProperties & Record<"--count", number> = {
  "--count": HOME_PHOTOS.length,
};

// Trial design: one cover over a large wordmark fills the first screen. Scrolling closes
// the cover from the bottom up, and the home page's content follows under its edge.
export default async function CoverOverWordmarkPage() {
  const [metadata, home, about, page] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("HomeStage"),
    getTranslations("AboutPage"),
    getTranslations("HomePage"),
  ]);

  return (
    <main className={styles.page} style={PAGE_STYLE}>
      <h1 className={homeStyles.hidden}>{metadata("siteName")}</h1>
      <CoverShutter className={styles.hero}>
        <ShrinkingWordmark className={styles.wordmark} />
        <div className={styles.cover} data-cover>
          <div className={styles.window}>
            <CoverSheen share={0.6} followSeconds={0.8}>
              {/* Placeholder for the cover: a crossed box, which may also stay as it is.
                  Its words are not final, and the Turkish is unreviewed. */}
              <div className={styles.placeholder}>
                <svg className={styles.crossedBox} aria-hidden="true">
                  <rect width="100%" height="100%" />
                  <line x1="0" y1="0" x2="100%" y2="100%" />
                  <line x1="100%" y1="0" x2="0" y2="100%" />
                </svg>
                <p className={styles.label}>
                  {page("coverPlaceholder")
                    .split(" ")
                    .map((word) => (
                      <Fragment key={word}>
                        <span>{word}</span>{" "}
                      </Fragment>
                    ))}
                </p>
              </div>
            </CoverSheen>
          </div>
        </div>
      </CoverShutter>
      <ScrollHold>
        <div className={homeStyles.page}>
          <PhotoLane
            releaseNote={page("releaseNote")}
            pauseLabel={page("pausePhotos")}
            playLabel={page("playPhotos")}
          />
          <p className={homeStyles.text}>
            {about.rich("what.body", {b: (chunks) => chunks})}
          </p>
          <Link href="/newsletter" className={`${homeStyles.link} type-mono`}>
            {home("newsletter")} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </ScrollHold>
    </main>
  );
}
