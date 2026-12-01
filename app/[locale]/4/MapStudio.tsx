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
const DESIGNED_SIZE = 100;
// The map's share of the width available to it, in percent.
const WIDTH_RANGE = {min: 60, max: 100, step: 5};
// The map's height, in percent of one screen below the header.
const HEIGHT_RANGE = {min: 70, max: 130, step: 5};
const DESIGNED_HEIGHT = 100;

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
  const [size, setSize] = useState(DESIGNED_SIZE);
  const [lineStyle, setLineStyle] = useState(initialLineStyle);
  const [width, setWidth] = useState(WIDTH_RANGE.max);
  const [height, setHeight] = useState(DESIGNED_HEIGHT);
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
          <RangeField
            legend="Scene width"
            {...WIDTH_RANGE}
            value={width}
            unit="%"
            onChange={setWidth}
          />
          <RangeField
            legend="Scene height"
            {...HEIGHT_RANGE}
            value={height}
            unit="%"
            onChange={setHeight}
          />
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
            widthShare={width / 100}
            heightShare={height / 100}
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
