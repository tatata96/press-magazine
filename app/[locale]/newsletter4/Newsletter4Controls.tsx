"use client";

import {useState} from "react";
import CopyConfigButton from "../../components/site-footer/CopyConfigButton";
import {ART_OPTIONS, HEADLINE_FONTS} from "./settings";
import type {ArtId, HeadlineFontId, Settings} from "./settings";
import styles from "../newsletter3/controls.module.scss";

type ColorKey = "sheet" | "page";
type ToggleKey = "showTop" | "showBottom" | "showLeft" | "showRight";
type SliderKey = "tilt" | "shadow" | "burstSize" | "titleSize" | "artSize";

const COLORS: {key: ColorKey; label: string}[] = [
  {key: "sheet", label: "Sheet"},
  {key: "page", label: "Page (no background)"},
];

const TOGGLES: {key: ToggleKey; label: string}[] = [
  {key: "showTop", label: "Top"},
  {key: "showBottom", label: "Bottom"},
  {key: "showLeft", label: "Left"},
  {key: "showRight", label: "Right"},
];

const SLIDERS: {
  key: SliderKey;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}[] = [
  {key: "tilt", label: "Tilt", min: 0, max: 3, step: 0.1, unit: "°"},
  {
    key: "shadow",
    label: "Sheet shadow",
    min: 0,
    max: 0.7,
    step: 0.02,
    unit: "",
  },
  {
    key: "burstSize",
    label: "Title size",
    min: 60,
    max: 130,
    step: 2,
    unit: "%",
  },
  {
    key: "titleSize",
    label: "Title size",
    min: 60,
    max: 140,
    step: 2,
    unit: "%",
  },
  {
    key: "artSize",
    label: "Picture size",
    min: 50,
    max: 200,
    step: 5,
    unit: "%",
  },
];

// THROWAWAY: review panel for the newsletter4 look. Collapsed to one button,
// like the footer controls, and opened on click. Bottom left, since the footer
// controls own the bottom right. Changes apply live; nothing is saved, so copy
// the config before leaving the page. Shares its styles with newsletter3.
export default function Newsletter4Controls({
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
        <p className={styles.group}>Colours</p>
        {COLORS.map(({key, label}) => (
          <label key={key} className={styles.row}>
            <span>{label}</span>
            <input
              type="color"
              value={settings[key]}
              onChange={(event) =>
                onChange({...settings, [key]: event.target.value})
              }
            />
          </label>
        ))}
        <p className={styles.group}>Show</p>
        {TOGGLES.map(({key, label}) => (
          <label key={key} className={styles.row}>
            <span>{label}</span>
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(event) =>
                onChange({...settings, [key]: event.target.checked})
              }
            />
          </label>
        ))}
        <p className={styles.group}>Headline</p>
        <label className={styles.slider}>
          <span>Font</span>
          <select
            value={settings.headlineFont}
            onChange={(event) =>
              onChange({
                ...settings,
                headlineFont: event.target.value as HeadlineFontId,
              })
            }
          >
            {HEADLINE_FONTS.map(({id, label}) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className={styles.group}>Pictures (drag on the card)</p>
        {ART_OPTIONS.map(({id, label}) => (
          <label key={id} className={styles.row}>
            <span>{label}</span>
            <input
              type="checkbox"
              checked={settings.art.includes(id)}
              onChange={(event) =>
                onChange({
                  ...settings,
                  art: event.target.checked
                    ? [...settings.art, id]
                    : settings.art.filter((item: ArtId) => item !== id),
                })
              }
            />
          </label>
        ))}
        <p className={styles.group}>Sizes</p>
        {SLIDERS.map(({key, label, min, max, step, unit}) => (
          <label key={key} className={styles.slider}>
            <span>
              {label}{" "}
              <output>
                {settings[key]}
                {unit}
              </output>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={settings[key]}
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
            source="Newsletter4 controls"
            values={settings}
            className={styles.button}
          />
        </div>
      </div>
    </div>
  );
}
