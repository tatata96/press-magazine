"use client";

import {useState} from "react";
import {coverTuning, setCoverTuning} from "./cover-tuning";
import type {CoverTuningKey} from "./cover-tuning";

const CONTROLS: {key: CoverTuningKey; label: string; min: number; max: number; step: number}[] = [
  {key: "gap", label: "gap (px)", min: 0, max: 200, step: 2},
  {key: "drift", label: "drift", min: 0, max: 0.9, step: 0.05},
  {key: "closedBy", label: "closed by", min: 0.3, max: 1, step: 0.05},
  {key: "snapFrom", label: "snap from", min: 0.3, max: 0.99, step: 0.01},
  {key: "lineHold", label: "line hold", min: 0, max: 600, step: 10},
  {key: "lineShrink", label: "line shrink", min: 10, max: 600, step: 10},
  {key: "snapPower", label: "snap power", min: 1, max: 12, step: 0.5},
];

// Development-only sliders for tuning the cover's scroll motion. Desktop only: phones use fixed values.
export default function CoverTuningPanel() {
  const [values, setValues] = useState({...coverTuning});

  const update = (key: CoverTuningKey, value: number) => {
    setCoverTuning(key, value);
    setValues({...coverTuning});
  };

  return (
    <aside
      style={{
        position: "fixed",
        right: 12,
        bottom: 12,
        zIndex: 1000,
        padding: 12,
        background: "#fff",
        border: "1px solid #000",
        font: "12px monospace",
        display: "grid",
        gap: 6,
      }}
    >
      {CONTROLS.map(({key, label, min, max, step}) => (
        <label key={key} style={{display: "grid", gridTemplateColumns: "90px 140px 40px", gap: 8}}>
          {label}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={values[key]}
            onChange={(event) => update(key, Number(event.target.value))}
          />
          {values[key]}
        </label>
      ))}
    </aside>
  );
}
