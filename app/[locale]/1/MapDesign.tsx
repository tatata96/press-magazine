import {getTranslations} from "next-intl/server";
import type {HeadlineFont} from "./headline-fonts";
import type {LineStyle} from "./intro-timeline";
import styles from "./map.module.scss";
import type {MapContent} from "./map-content";
import MapHeadline from "./MapHeadline";
import MapStudio from "./MapStudio";
import PhotoMap from "./PhotoMap";

type MapDesignProps = {
  lineStyle: LineStyle;
  headlineFont: HeadlineFont;
  // Adds a sidebar for trying out other fonts, sizes and line styles.
  hasControls?: boolean;
};

// A one-screen map of pinned photos, text and cities joined by lines, with a sentence about
// the magazine broken across it.
export default async function MapDesign({
  lineStyle,
  headlineFont,
  hasControls = false,
}: MapDesignProps) {
  const [header, home, t] = await Promise.all([
    getTranslations("Header"),
    getTranslations("HomeStage"),
    getTranslations("LandingMap"),
  ]);
  const content: MapContent = {
    phrases: [0, 1, 2, 3].map((index) => t(`headline.${index}`)),
    notes: {issue: home("issue"), intro: home("about")},
    cityNames: {
      istanbul: t("cities.istanbul"),
      paris: t("cities.paris"),
      milan: t("cities.milan"),
      london: t("cities.london"),
      berlin: t("cities.berlin"),
      newYork: t("cities.newYork"),
    },
    pageNames: {
      about: header("about"),
      newsletter: header("newsletter"),
      shop: header("subscribe"),
    },
    shopRingText: t("shopRing"),
  };

  return (
    <main className={styles.page}>
      {hasControls ? (
        <MapStudio
          content={content}
          initialLineStyle={lineStyle}
          initialFont={headlineFont}
        />
      ) : (
        <PhotoMap {...content} lineStyle={lineStyle}>
          <MapHeadline phrases={content.phrases} font={headlineFont} />
        </PhotoMap>
      )}
    </main>
  );
}
