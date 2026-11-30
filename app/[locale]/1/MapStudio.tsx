"use client";

import {useState, useSyncExternalStore} from "react";
import {HEADLINE_FONTS} from "./headline-fonts";
import type {HeadlineFont} from "./headline-fonts";
import type {LineStyle} from "./intro-timeline";
import type {MapContent} from "./map-content";
import MapHeadline from "./MapHeadline";
import PhotoMap from "./PhotoMap";
import styles from "./studio.module.scss";

// Below this width the sidebar lies over the map and starts closed.
const COMPACT_QUERY = "(max-width: 1023px)";

// This is a design tool for the team, not site copy, so it is written in English only.
const LINE_STYLES: {id: LineStyle; name: string}[] = [
  {id: "thread", name: "Threads spring tight"},
  {id: "draw", name: "Drawn outward"},
  {id: "appear", name: "Appear piece by piece"},
];

const SIZE = {min: 60, max: 130, step: 5, initial: 100};

function subscribeToCompact(onChange: () => void) {
  const query = window.matchMedia(COMPACT_QUERY);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

type MapStudioProps = {
  content: MapContent;
  initialFont: HeadlineFont;
  initialLineStyle: LineStyle;
};

// The map beside a sidebar that changes its type and its first-load animation.
export default function MapStudio({
  content,
  initialFont,
  initialLineStyle,
}: MapStudioProps) {
  const [font, setFont] = useState(initialFont);
  const [size, setSize] = useState(SIZE.initial);
  const [lineStyle, setLineStyle] = useState(initialLineStyle);
  // Counts requests to play the animation again; each one starts the map afresh.
  const [run, setRun] = useState(0);
  // Null until the viewer opens or closes the sidebar themselves.
  const [choice, setChoice] = useState<boolean | null>(null);
  const isCompact = useSyncExternalStore(
    subscribeToCompact,
    () => window.matchMedia(COMPACT_QUERY).matches,
    () => null,
  );
  const isOpen = choice ?? isCompact === false;

  function replay() {
    setRun((current) => current + 1);
  }

  function chooseLineStyle(next: LineStyle) {
    setLineStyle(next);
    replay();
  }

  return (
    <div className={styles.studio}>
      <div className={styles.stage}>
        <PhotoMap
          key={run}
          {...content}
          lineStyle={lineStyle}
          isReplay={run > 0}
        >
          <MapHeadline
            phrases={content.phrases}
            font={font}
            scale={size / 100}
          />
        </PhotoMap>
        {/* On the map itself, so the animation can be replayed with the sidebar closed. */}
        <div className={`${styles.actions} type-mono`} lang="en">
          <button
            type="button"
            className={styles.button}
            aria-label="Replay animation"
            onClick={replay}
          >
            <span aria-hidden="true">↻</span> Replay
          </button>
          {!isOpen && (
            <button
              type="button"
              className={styles.button}
              aria-expanded={false}
              onClick={() => setChoice(true)}
            >
              Controls
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <aside
          className={`${styles.sidebar} type-mono`}
          aria-label="Design controls"
          lang="en"
        >
          <div className={styles.heading}>
            <h2>Controls</h2>
            <button
              type="button"
              className={styles.button}
              aria-expanded
              onClick={() => setChoice(false)}
            >
              Hide
            </button>
          </div>

          <fieldset>
            <legend>Story font</legend>
            {HEADLINE_FONTS.map(({id, name}) => (
              <label key={id}>
                <input
                  type="radio"
                  name="story-font"
                  checked={font === id}
                  onChange={() => setFont(id)}
                />
                <span className={styles[id]}>{name}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Story font size</legend>
            <label className={styles.slider}>
              <input
                type="range"
                min={SIZE.min}
                max={SIZE.max}
                step={SIZE.step}
                value={size}
                aria-label="Story font size"
                aria-valuetext={`${size}%`}
                onChange={(event) => setSize(Number(event.target.value))}
              />
              <output>{size}%</output>
            </label>
          </fieldset>

          <fieldset>
            <legend>Lines animation</legend>
            {LINE_STYLES.map(({id, name}) => (
              <label key={id}>
                <input
                  type="radio"
                  name="line-style"
                  checked={lineStyle === id}
                  onChange={() => chooseLineStyle(id)}
                />
                <span>{name}</span>
              </label>
            ))}
            <button
              type="button"
              className={styles.button}
              onClick={replay}
            >
              Replay animation
            </button>
          </fieldset>
        </aside>
      )}
    </div>
  );
}
