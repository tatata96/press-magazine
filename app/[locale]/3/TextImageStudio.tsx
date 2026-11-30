"use client";

import Image from "next/image";
import {useState} from "react";
import type {CSSProperties, ReactNode} from "react";
import {RadioGroup, RangeField} from "@/app/components/studio/StudioFields";
import StudioShell from "@/app/components/studio/StudioShell";
import studio from "@/app/components/studio/studio.module.scss";
import {Link} from "@/i18n/navigation";
import {PHOTOS, WORD_FONTS} from "../2/options";
import type {WordFont} from "../2/options";
import {
  ALIGNMENTS,
  DEFAULT_PHOTOS,
  ENTRANCES,
  TEXT_LENGTHS,
} from "./options";
import type {Alignment, Entrance, TextLength} from "./options";
import {getEntranceOrder, togglePhoto} from "./photo-selection";
import styles from "./text-image.module.scss";

const FONT_OPTIONS = WORD_FONTS.map(({id, name}) => ({
  id,
  name,
  className: studio[id],
}));

type PageStyle = CSSProperties & Record<`--${string}`, number>;

function getImageStyle(index: number, count: number): PageStyle {
  return {"--order": getEntranceOrder(index, count)};
}

export type TextImageContent = {
  siteName: string;
  caption: string;
  text: Record<TextLength, ReactNode>;
  linkLabel: string;
};

// The home page pared down to images, text and the newsletter link, with a sidebar to try
// out photos and type.
export default function TextImageStudio({
  content,
}: {
  content: TextImageContent;
}) {
  const [photos, setPhotos] = useState(DEFAULT_PHOTOS);
  const [imageSize, setImageSize] = useState(100);
  const [textLength, setTextLength] = useState<TextLength>("long");
  const [font, setFont] = useState<WordFont>("crit");
  const [textSize, setTextSize] = useState(100);
  const [isUppercase, setUppercase] = useState(true);
  const [alignment, setAlignment] = useState<Alignment>("center");
  const [entrance, setEntrance] = useState<Entrance>("steps");
  // Counts requests to play the entrance again.
  const [run, setRun] = useState(0);
  // Three or more photos make a row.
  const layout = photos.length === 1 ? "one" : photos.length === 2 ? "two" : "row";
  const style: PageStyle = {
    "--image-scale": imageSize / 100,
    "--text-scale": textSize / 100,
    "--count": photos.length,
  };

  function replay() {
    setRun((current) => current + 1);
  }

  function chooseEntrance(next: Entrance) {
    setEntrance(next);
    replay();
  }

  const controls = (
    <>
      <fieldset>
        <legend>Photos ({photos.length} shown)</legend>
        <div className={studio.photos}>
          {PHOTOS.map((src, index) => (
            <label key={src}>
              <input
                type="checkbox"
                aria-label={`Photo ${index + 1}`}
                checked={photos.includes(src)}
                onChange={() =>
                  setPhotos((current) => togglePhoto(current, src))
                }
              />
              <Image src={src} alt="" width={48} height={64} />
            </label>
          ))}
        </div>
      </fieldset>
      <RangeField
        legend="Image size"
        min={80}
        max={150}
        step={5}
        value={imageSize}
        unit="%"
        onChange={setImageSize}
      />
      <RadioGroup
        legend="Text"
        options={TEXT_LENGTHS}
        value={textLength}
        onChange={setTextLength}
      />
      <RadioGroup
        legend="Text font"
        options={FONT_OPTIONS}
        value={font}
        onChange={setFont}
      />
      <RangeField
        legend="Text size"
        min={70}
        max={100}
        step={5}
        value={textSize}
        unit="%"
        onChange={setTextSize}
      />
      <fieldset>
        <legend>Letters</legend>
        <label>
          <input
            type="checkbox"
            checked={isUppercase}
            onChange={(event) => setUppercase(event.target.checked)}
          />
          <span>Capitals</span>
        </label>
      </fieldset>
      <RadioGroup
        legend="Alignment"
        options={ALIGNMENTS}
        value={alignment}
        onChange={setAlignment}
      />
      <RadioGroup
        legend="Entrance"
        options={ENTRANCES}
        value={entrance}
        onChange={chooseEntrance}
      />
    </>
  );

  return (
    <StudioShell controls={controls} onReplay={replay}>
      {(actions) => (
        <>
          <div
            // A new key starts the entrance from the beginning.
            key={run}
            className={styles.content}
            style={style}
            data-entrance={entrance}
          >
            <h1 className={styles.hidden}>{content.siteName}</h1>

            <div
              className={`${styles.images} ${styles[layout]}`}
            >
              {photos.map((src, index) => (
                <figure
                  key={src}
                  className={styles.image}
                  style={getImageStyle(index, photos.length)}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 480px, 80vw"
                    loading="eager"
                  />
                </figure>
              ))}
            </div>

            <p className={`${styles.caption} type-mono`}>{content.caption}</p>
            <p
              className={`${styles.text} ${styles[textLength]} ${styles[font]} ${styles[alignment]} ${isUppercase ? styles.uppercase : ""}`}
            >
              {content.text[textLength]}
            </p>
            <Link href="/newsletter" className={`${styles.link} type-mono`}>
              {content.linkLabel} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={styles.actions}>{actions}</div>
        </>
      )}
    </StudioShell>
  );
}
