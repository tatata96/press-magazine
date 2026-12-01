import {getMapContent} from "./get-map-content";
import type {HeadlineFont} from "./headline-fonts";
import type {LineStyle} from "./intro-timeline";
import styles from "./map.module.scss";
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
  const content = await getMapContent();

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
