import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import type {CSSProperties} from "react";
import {Link} from "@/i18n/navigation";
import {getPageMetadata} from "@/lib/seo";
import {HOME_PHOTOS} from "./home-photos";
import styles from "./home.module.scss";
import PhotoLane from "./PhotoLane";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "",
    absoluteTitle: true,
  });
}

// Timings and sizes in both stylesheets depend on how many photos there are.
const PAGE_STYLE: CSSProperties & Record<"--count", number> = {
  "--count": HOME_PHOTOS.length,
};

export default async function Home() {
  // The "HomeStage" and "AboutPage" copy is not final, and its Turkish is unreviewed.
  const [metadata, home, about, page] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("HomeStage"),
    getTranslations("AboutPage"),
    getTranslations("HomePage"),
  ]);

  return (
    <main className={styles.page} style={PAGE_STYLE}>
      <h1 className={styles.hidden}>{metadata("siteName")}</h1>
      <PhotoLane
        releaseNote={page("releaseNote")}
        pauseLabel={page("pausePhotos")}
        playLabel={page("playPhotos")}
      />
      <p className={styles.text}>
        {about.rich("what.body", {b: (chunks) => chunks})}
      </p>
      <Link href="/newsletter" className={`${styles.link} type-mono`}>
        {home("newsletter")} <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
