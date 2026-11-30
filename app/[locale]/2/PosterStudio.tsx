"use client";

import Image from "next/image";
import {useState} from "react";
import type {CSSProperties, ReactNode} from "react";
import {RadioGroup, RangeField} from "@/app/components/studio/StudioFields";
import StudioShell from "@/app/components/studio/StudioShell";
import studioStyles from "@/app/components/studio/studio.module.scss";
import {Link} from "@/i18n/navigation";
import Arrangement from "./Arrangement";
import DraggableCover from "./DraggableCover";
import {getVisibleRows, LAYOUTS, PIECES} from "./layouts";
import type {Layout} from "./layouts";
import {DEFAULTS, ENTRANCES, WORD_FONTS} from "./options";
import type {Entrance, WordFont} from "./options";
import PhotoPicker from "./PhotoPicker";
import poster from "./poster.module.scss";
import type {PosterContent} from "./poster-content";
import styles from "./studio.module.scss";

const INITIAL_LAYOUT =
  LAYOUTS.find(({id}) => id === DEFAULTS.layout) ?? LAYOUTS[0];

const FONT_OPTIONS = WORD_FONTS.map(({id, name}) => ({
  id,
  name,
  className: studioStyles[id],
}));

type StageStyle = CSSProperties & Record<`--${string}`, string | number>;

type PosterStudioProps = {
  content: PosterContent;
  languageSwitch: ReactNode;
};

// The poster design with a sidebar that changes its layout, pieces, look and entrance.
export default function PosterStudio({
  content,
  languageSwitch,
}: PosterStudioProps) {
  const [layout, setLayout] = useState<Layout>(INITIAL_LAYOUT);
  const [pieces, setPieces] = useState(INITIAL_LAYOUT.pieces);
  const [spacing, setSpacing] = useState(INITIAL_LAYOUT.spacing);
  const [isMonochrome, setMonochrome] = useState(INITIAL_LAYOUT.isMonochrome);
  const [font, setFont] = useState<WordFont>(DEFAULTS.font);
  const [coverPhoto, setCoverPhoto] = useState<string>(DEFAULTS.coverPhoto);
  const [photo, setPhoto] = useState<string>(DEFAULTS.photo);
  const [coverSize, setCoverSize] = useState<number>(DEFAULTS.coverSize);
  const [coverTilt, setCoverTilt] = useState<number>(DEFAULTS.coverTilt);
  const [entrance, setEntrance] = useState<Entrance>(DEFAULTS.entrance);
  // Counts requests to play the entrance again.
  const [run, setRun] = useState(0);

  const wordFont = WORD_FONTS.find(({id}) => id === font) ?? WORD_FONTS[0];
  const stageStyle: StageStyle = {
    "--gap": `${spacing}px`,
    "--cover-scale": coverSize / 100,
    "--cover-tilt": `${coverTilt}deg`,
  };

  function replay() {
    setRun((current) => current + 1);
  }

  // A layout opens as designed; the pieces can then be changed.
  function chooseLayout(id: Layout["id"]) {
    const next = LAYOUTS.find((candidate) => candidate.id === id);

    if (next) {
      setLayout(next);
      setPieces(next.pieces);
      setSpacing(next.spacing);
      setMonochrome(next.isMonochrome);
    }
  }

  function chooseEntrance(next: Entrance) {
    setEntrance(next);
    replay();
  }

  const controls = (
    <>
      <RadioGroup
        legend="Layout"
        options={LAYOUTS}
        value={layout.id}
        onChange={chooseLayout}
      />

      <fieldset>
        <legend>Pieces</legend>
        {PIECES.map(({id, name}) => (
          <label key={id}>
            <input
              type="checkbox"
              checked={pieces[id]}
              onChange={(event) => {
                const isShown = event.target.checked;

                setPieces((current) => ({...current, [id]: isShown}));
              }}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>

      <RangeField
        legend="Spacing"
        min={0}
        max={32}
        step={2}
        value={spacing}
        unit="px"
        onChange={setSpacing}
      />

      {pieces.cover && (
        <>
          <RangeField
            legend="Cover size"
            min={60}
            max={160}
            step={5}
            value={coverSize}
            unit="%"
            onChange={setCoverSize}
          />
          <RangeField
            legend="Cover tilt"
            min={-20}
            max={20}
            step={1}
            value={coverTilt}
            unit="°"
            onChange={setCoverTilt}
          />
          <PhotoPicker
            legend="Cover photo"
            value={coverPhoto}
            onChange={setCoverPhoto}
          />
        </>
      )}

      {pieces.photo && (
        <PhotoPicker legend="Photo" value={photo} onChange={setPhoto} />
      )}

      <fieldset>
        <legend>Photo colour</legend>
        <label>
          <input
            type="checkbox"
            checked={isMonochrome}
            onChange={(event) => setMonochrome(event.target.checked)}
          />
          <span>Black and white</span>
        </label>
      </fieldset>

      <RadioGroup
        legend="Word font"
        options={FONT_OPTIONS}
        value={font}
        onChange={setFont}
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
        <div className={styles.poster} style={stageStyle}>
          <header className={poster.bar}>
            {/* The brand name keeps English capitals, so Turkish does not dot its "i". */}
            <h1 className={poster.barText} lang="en">
              {content.siteName}
            </h1>
            <p className={poster.barText}>{content.issue}</p>
            {languageSwitch}
          </header>

          <main
            // A new key starts the entrance from the beginning.
            key={`${layout.id}-${run}`}
            className={styles.composition}
            data-font={font}
            data-entrance={entrance}
            data-flush={spacing === 0 || undefined}
            data-monochrome={isMonochrome || undefined}
          >
            <nav
              className={styles.menu}
              aria-label={content.navigationLabel}
            >
              {(["wide", "tall"] as const).map((screen) => (
                <Arrangement
                  key={screen}
                  screen={screen}
                  rows={getVisibleRows(layout, screen, pieces)}
                  content={content}
                  darkWords={layout.darkWords}
                  wordFont={wordFont}
                  photo={photo}
                />
              ))}
            </nav>

            {/* Lies over the cells like a pasted print and can be dragged out of the way. */}
            {pieces.cover && (
              <DraggableCover>
                <Image
                  src={coverPhoto}
                  alt=""
                  width={2599}
                  height={3544}
                  sizes="(min-width: 768px) 36vw, 54vw"
                  loading="eager"
                />
              </DraggableCover>
            )}
          </main>

          <footer className={`${poster.bar} ${poster.footer}`}>
            {!pieces.statement && (
              <p className={poster.barText}>{content.statement}</p>
            )}
            {content.email && (
              <a href={`mailto:${content.email}`} lang="en">
                {content.email}
              </a>
            )}
            <Link href="/privacy">{content.privacy}</Link>
            <Link href="/shipping-and-returns">
              {content.shippingAndReturns}
            </Link>
            {actions}
          </footer>
        </div>
      )}
    </StudioShell>
  );
}
