import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import type {CSSProperties} from "react";
import Image from "next/image";
import CoverSheen from "@/app/components/cover/CoverSheen";
import {Link} from "@/i18n/navigation";
import {getPageMetadata} from "@/lib/seo";
import {getPrintCoverImageUrl} from "@/lib/shopify/plan-products";
import {getPlanProducts} from "@/lib/shopify/products";
import {HOME_PHOTOS} from "./home-photos";
import homeStyles from "./home.module.scss";
import PhotoLane from "./PhotoLane";
import RevealText from "./RevealText";
import ScrollHold from "./ScrollHold";
import ShrinkingWordmark from "./ShrinkingWordmark";
import CoverShutter from "./CoverShutter";
import styles from "./cover-home.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "",
    absoluteTitle: true,
  });
}

// Shown when Shopify is unavailable or has no cover picture.
const FALLBACK_COVER = "/images/cover-no1.jpeg";

const PAGE_STYLE: CSSProperties & Record<"--count", number> = {
  "--count": HOME_PHOTOS.length,
};

// One cover over a large wordmark fills the first screen. Scrolling closes
// the cover from the bottom up, and the home page's content follows under its edge.
export default async function Home() {
  const [metadata, header, home, about, page, plans] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("Header"),
    getTranslations("HomeStage"),
    getTranslations("AboutPage"),
    getTranslations("HomePage"),
    getPlanProducts(),
  ]);
  const coverImage = getPrintCoverImageUrl(plans) ?? FALLBACK_COVER;

  return (
    <main className={styles.page} style={PAGE_STYLE}>
      <h1 className={homeStyles.hidden}>{metadata("siteName")}</h1>
      <CoverShutter className={styles.hero}>
        <ShrinkingWordmark className={styles.wordmark} />
        <div className={styles.cover} data-cover>
          <div className={styles.window}>
            <Link
              href="/subscribe"
              className={styles.coverLink}
              aria-label={header("subscribe")}
            >
              <CoverSheen share={0.6} followSeconds={0.8}>
                <Image
                  className={styles.coverImage}
                  src={coverImage}
                  alt={metadata("siteName")}
                  width={1173}
                  height={1600}
                  sizes="(min-width: 768px) 576px, 80vw"
                  priority
                />
              </CoverSheen>
            </Link>
          </div>
        </div>
      </CoverShutter>
      <ScrollHold>
        <div className={homeStyles.page}>
          <PhotoLane releaseNote={page("releaseNote")} />
          <p className={homeStyles.text}>
            <RevealText
              text={String(about.raw("what.body")).replace(/<\/?b>/g, "")}
            />
          </p>
          <Link href="/newsletter" className={`${homeStyles.link} type-mono`}>
            {home("newsletter")} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </ScrollHold>
    </main>
  );
}
