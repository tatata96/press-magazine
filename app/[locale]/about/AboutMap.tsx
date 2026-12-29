import {getMapContent} from "../4/get-map-content";
import MapHeadline from "../4/MapHeadline";
import PhotoMap from "../4/PhotoMap";
import styles from "./about-map.module.scss";

// The map as a section of the About page. It is held in place while scrolling builds it, and
// leaves the main heading to the page.
export default async function AboutMap() {
  const content = await getMapContent();

  return (
    <div className={styles.track} data-scroll-track>
      <div className={styles.section}>
        <PhotoMap
          {...content}
          lineStyle="appear"
          isScrollDriven
          widthShare={0.75}
          heightShare={0.85}
          currentPage="about"
        >
          <MapHeadline
            as="p"
            phrases={content.phrases}
            font="crit"
            scale={0.75}
          />
        </PhotoMap>
      </div>
    </div>
  );
}
