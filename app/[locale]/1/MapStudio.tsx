"use client";

import {useState} from "react";
import {RadioGroup, RangeField} from "@/app/components/studio/StudioFields";
import StudioShell from "@/app/components/studio/StudioShell";
import studio from "@/app/components/studio/studio.module.scss";
import {HEADLINE_FONTS} from "./headline-fonts";
import type {HeadlineFont} from "./headline-fonts";
import type {LineStyle} from "./intro-timeline";
import type {MapContent} from "./map-content";
import MapHeadline from "./MapHeadline";
import PhotoMap from "./PhotoMap";

const LINE_STYLES: {id: LineStyle; name: string}[] = [
  {id: "thread", name: "Threads spring tight"},
  {id: "draw", name: "Drawn outward"},
  {id: "appear", name: "Appear piece by piece"},
];

const FONT_OPTIONS = HEADLINE_FONTS.map(({id, name}) => ({
  id,
  name,
  className: studio[id],
}));

const SIZE_RANGE = {min: 60, max: 130, step: 5};
const INITIAL_SIZE = 100;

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
  const [size, setSize] = useState(INITIAL_SIZE);
  const [lineStyle, setLineStyle] = useState(initialLineStyle);
  // Counts requests to play the animation again; each one starts the map afresh.
  const [run, setRun] = useState(0);

  function replay() {
    setRun((current) => current + 1);
  }

  function chooseLineStyle(next: LineStyle) {
    setLineStyle(next);
    replay();
  }

  return (
    <StudioShell
      onReplay={replay}
      controls={
        <>
          <RadioGroup
            legend="Story font"
            options={FONT_OPTIONS}
            value={font}
            onChange={setFont}
          />
          <RangeField
            legend="Story font size"
            {...SIZE_RANGE}
            value={size}
            unit="%"
            onChange={setSize}
          />
          <RadioGroup
            legend="Lines animation"
            options={LINE_STYLES}
            value={lineStyle}
            onChange={chooseLineStyle}
          >
            <button type="button" className={studio.button} onClick={replay}>
              Replay animation
            </button>
          </RadioGroup>
        </>
      }
    >
      {(actions) => (
        <>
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
          <div className={studio.floating}>{actions}</div>
        </>
      )}
    </StudioShell>
  );
}
