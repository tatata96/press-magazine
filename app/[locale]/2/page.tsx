import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import type {CSSProperties} from "react";
import {Link} from "@/i18n/navigation";
import {getPageMetadata} from "@/lib/seo";
import {HOME_PHOTOS} from "../home-photos";
import homeStyles from "../home.module.scss";
import PhotoLane from "../PhotoLane";
import ScrollHold from "../ScrollHold";
import ShrinkingWordmark from "../ShrinkingWordmark";
import styles from "./page.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const metadata = await getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/2",
    absoluteTitle: true,
  });

  // A trial home page design, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

const PAGE_STYLE: CSSProperties & Record<"--count", number> = {
  "--count": HOME_PHOTOS.length,
};

// Trial design: the home page's moving photos pass over the foot of a large wordmark.
export default async function PhotosOverWordmarkPage() {
  const [metadata, home, about, page] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("HomeStage"),
    getTranslations("AboutPage"),
    getTranslations("HomePage"),
  ]);

  return (
    <main className={`${homeStyles.page} ${styles.page}`} style={PAGE_STYLE}>
      <h1 className={homeStyles.hidden}>{metadata("siteName")}</h1>
      <ShrinkingWordmark className={styles.wordmark} usesScrollTrigger />
      <ScrollHold className={styles.held} isCentred waitsForHold isSmoothed>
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
      </ScrollHold>
    </main>
  );
}
