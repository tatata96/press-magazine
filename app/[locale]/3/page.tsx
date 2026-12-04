import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import type {CSSProperties} from "react";
import Image from "next/image";
import CoverSheen from "@/app/components/cover/CoverSheen";
import coverStyles from "@/app/components/cover/cover.module.scss";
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
    path: "/3",
    absoluteTitle: true,
  });

  // A trial home page design, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

const PAGE_STYLE: CSSProperties & Record<"--count", number> = {
  "--count": HOME_PHOTOS.length,
};

// Trial design: one cover over a large wordmark fills the first screen, and the home
// page's content follows below.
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
      <div className={styles.hero}>
        <ShrinkingWordmark className={styles.wordmark} />
        <div className={styles.cover}>
          <CoverSheen share={0.6} followSeconds={0.8}>
            <figure className={coverStyles.cover}>
              <Image
                src="/images/newsletter/newsletter-11.jpg"
                alt=""
                width={2599}
                height={3544}
                sizes="(min-width: 768px) 480px, 70vw"
                loading="eager"
              />
            </figure>
          </CoverSheen>
        </div>
      </div>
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
