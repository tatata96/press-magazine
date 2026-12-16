"use client";

import {useState} from "react";
import type {ReactNode} from "react";
import ConfigActions from "@/app/components/studio/ConfigActions";
import PhotosField from "@/app/components/studio/PhotosField";
import {RangeField} from "@/app/components/studio/StudioFields";
import StudioShell from "@/app/components/studio/StudioShell";
import studio from "@/app/components/studio/studio.module.scss";
import {DEFAULT_SETTINGS} from "./draw";
import type {GlitchSettings} from "./draw";
import {GlitchContext} from "./glitch-context";

const FIELDS: {
  setting: Exclude<keyof GlitchSettings, "showPhotos">;
  legend: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}[] = [
  {
    setting: "glitchSeconds",
    legend: "Glitch length",
    min: 0.2,
    max: 3,
    step: 0.1,
    unit: "s",
  },
  {
    setting: "steps",
    legend: "Glitch steps",
    min: 3,
    max: 30,
    step: 1,
    unit: "",
  },
  {
    setting: "patterns",
    legend: "Patterns",
    min: 0,
    max: 100,
    step: 5,
    unit: "%",
  },
];

// The page with a sidebar for tuning its glitch.
export default function GlitchStudio({children}: {children: ReactNode}) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [replayCount, setReplayCount] = useState(0);

  return (
    <StudioShell
      onReplay={() => setReplayCount((count) => count + 1)}
      controls={
        <>
          <PhotosField
            isOn={settings.showPhotos}
            onChange={(showPhotos) =>
              setSettings((current) => ({...current, showPhotos}))
            }
          />
          {FIELDS.map(({setting, ...field}) => (
            <RangeField
              key={setting}
              {...field}
              value={settings[setting]}
              onChange={(value) =>
                setSettings((current) => ({...current, [setting]: value}))
              }
            />
          ))}
          <ConfigActions
            settings={settings}
            onReset={() => setSettings(DEFAULT_SETTINGS)}
          />
        </>
      }
    >
      {(actions) => (
        <GlitchContext value={{settings, replayCount}}>
          {children}
          <div className={studio.floating}>{actions}</div>
        </GlitchContext>
      )}
    </StudioShell>
  );
}
