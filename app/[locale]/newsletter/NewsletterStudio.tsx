"use client";

import {useRef, useState} from "react";
import type {CSSProperties, ReactNode} from "react";
import ConfigActions from "@/app/components/studio/ConfigActions";
import PhotosField from "@/app/components/studio/PhotosField";
import {RangeField} from "@/app/components/studio/StudioFields";
import StudioShell from "@/app/components/studio/StudioShell";
import studio from "@/app/components/studio/studio.module.scss";
import type {Entrance} from "./entrance";
import EntranceField from "./EntranceField";
import {restartAnimations} from "./restart-animations";

const DEFAULT_SETTINGS: {
  showPhotos: boolean;
  blockSpeed: number;
  entrance: Entrance;
  appearStepMs: number;
  formEntrance: Entrance;
  formDelayMs: number;
} = {
  showPhotos: true,
  blockSpeed: 100,
  entrance: "slide",
  appearStepMs: 150,
  formEntrance: "slide",
  formDelayMs: 0,
};

// The page with a sidebar for tuning its art.
export default function NewsletterStudio({children}: {children: ReactNode}) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const pageRef = useRef<HTMLDivElement>(null);
  const style: CSSProperties &
    Record<
      "--box-speed" | "--appear-step" | "--form-delay",
      string | number
    > = {
    "--form-delay": `${settings.formDelayMs}ms`,
    display: "contents",
    "--appear-step": `${settings.appearStepMs}ms`,
    "--box-speed": settings.blockSpeed / 100,
  };

  const replay = () => restartAnimations(pageRef.current);

  return (
    <StudioShell
      onReplay={replay}
      controls={
        <>
          <PhotosField
            isOn={settings.showPhotos}
            onChange={(showPhotos) =>
              setSettings((current) => ({...current, showPhotos}))
            }
          />
          <RangeField
            legend="Block speed"
            min={25}
            max={300}
            step={25}
            unit="%"
            value={settings.blockSpeed}
            onChange={(blockSpeed) =>
              setSettings((current) => ({...current, blockSpeed}))
            }
          />
          <EntranceField
            legend="Entrance"
            value={settings.entrance}
            onChange={(entrance) => {
              setSettings((current) => ({...current, entrance}));
              // Once the page has the new choice, so it plays from the start.
              requestAnimationFrame(replay);
            }}
          />
          <RangeField
            legend="Appear step"
            min={0}
            max={600}
            step={25}
            unit="ms"
            value={settings.appearStepMs}
            onChange={(appearStepMs) =>
              setSettings((current) => ({...current, appearStepMs}))
            }
          />
          <EntranceField
            legend="Form entrance"
            value={settings.formEntrance}
            onChange={(formEntrance) => {
              setSettings((current) => ({...current, formEntrance}));
              requestAnimationFrame(replay);
            }}
          />
          <RangeField
            legend="Form delay"
            min={0}
            max={3000}
            step={100}
            unit="ms"
            value={settings.formDelayMs}
            onChange={(formDelayMs) =>
              setSettings((current) => ({...current, formDelayMs}))
            }
          />
          <ConfigActions
            settings={settings}
            onReset={() => setSettings(DEFAULT_SETTINGS)}
          />
        </>
      }
    >
      {(actions) => (
        <div
          ref={pageRef}
          style={style}
          data-photos={settings.showPhotos ? "on" : "off"}
          data-entrance={settings.entrance}
          data-form-entrance={settings.formEntrance}
        >
          {children}
          <div className={studio.floating}>{actions}</div>
        </div>
      )}
    </StudioShell>
  );
}
