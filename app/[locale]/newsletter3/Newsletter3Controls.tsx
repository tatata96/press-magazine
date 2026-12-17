"use client";

import {useState} from "react";
import CopyConfigButton from "../../components/site-footer/CopyConfigButton";
import {BACKGROUNDS} from "./settings";
import type {BackgroundId, Settings} from "./settings";
import styles from "./controls.module.scss";

// Only the full photo or plain white are kept for this page.
const DIRECTIONS = BACKGROUNDS.filter(({id}) => id === "photo" || id === "none");

const TOP_BANDS = [
  {value: "#ffffff", label: "White"},
  {value: "#141414", label: "Black"},
];

const SLIDERS: {
  key: keyof Settings;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}[] = [
  {key: "gap", label: "Gap between bands", min: 0, max: 40, step: 1, unit: "px"},
  {key: "width", label: "Band width", min: 480, max: 1200, step: 8, unit: "px"},
  {key: "sideMargin", label: "Side margins", min: 0, max: 120, step: 2, unit: "px"},
  {key: "shadow", label: "Shadow", min: 0, max: 0.6, step: 0.02, unit: ""},
  {key: "logoSize", label: "Logo size", min: 24, max: 96, step: 2, unit: "px"},
];

// THROWAWAY: review panel for the newsletter3 look. Collapsed to one button,
// like the footer controls, and opened on click. Bottom left, since the footer
// controls own the bottom right. Changes apply live; nothing is saved, so copy
// the config before leaving the page.
export default function Newsletter3Controls({
  settings,
  onChange,
  onReset,
}: {
  settings: Settings;
  onChange: (settings: Settings) => void;
  onReset: () => void;
}) {
  const [isOpen, setOpen] = useState(false);

  if (!isOpen) {
    return (
      <div className={`${styles.controls} type-mono`} lang="en">
        <button
          type="button"
          className={styles.button}
          aria-expanded={false}
          onClick={() => setOpen(true)}
        >
          Newsletter controls
        </button>
      </div>
    );
  }

  return (
    <div className={`${styles.controls} type-mono`} lang="en">
      <div role="group" aria-label="Newsletter controls" className={styles.box}>
        <div className={styles.heading}>
          <strong>Newsletter controls</strong>
          <button
            type="button"
            className={styles.button}
            aria-expanded
            onClick={() => setOpen(false)}
          >
            Close
          </button>
        </div>
        <p className={styles.group}>Background</p>
        <label className={styles.slider}>
          <span>Direction</span>
          <select
            value={settings.background}
            onChange={(event) =>
              onChange({
                ...settings,
                background: event.target.value as BackgroundId,
              })
            }
          >
            {DIRECTIONS.map(({id, label}) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className={styles.group}>Top band</p>
        {TOP_BANDS.map(({value, label}) => (
          <label key={value} className={styles.row}>
            <span>{label}</span>
            <input
              type="radio"
              name="top-band"
              checked={settings.headBand === value}
              onChange={() => onChange({...settings, headBand: value})}
            />
          </label>
        ))}
        <p className={styles.group}>Bands</p>
        {SLIDERS.map(({key, label, min, max, step, unit}) => (
          <label key={key} className={styles.slider}>
            <span>
              {label} <output>{settings[key]}{unit}</output>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={settings[key] as number}
              onChange={(event) =>
                onChange({...settings, [key]: Number(event.target.value)})
              }
            />
          </label>
        ))}
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={onReset}>
            Reset
          </button>
          <CopyConfigButton
            source="Newsletter3 controls"
            values={settings}
            className={styles.button}
          />
        </div>
      </div>
    </div>
  );
}
