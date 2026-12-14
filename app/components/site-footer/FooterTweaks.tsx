"use client";

import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import CopyConfigButton from "./CopyConfigButton";
import styles from "./footer-tweaks.module.scss";

const alignLabels = {
  left: "Left",
  center: "Center",
  right: "Right",
} as const;

type TweakValues = {
  headerHeight: number;
  logoWidth: number;
  teamNameSize: number;
  teamSpacing: number;
  logoKind: "emblem" | "wordmark";
  logoAlign: "left" | "center" | "right";
  isInverted: boolean;
  isPitchBlack: boolean;
};

const defaults: TweakValues = {
  headerHeight: 128,
  logoWidth: 130,
  teamNameSize: 20,
  teamSpacing: 24,
  logoKind: "emblem",
  logoAlign: "center",
  isInverted: false,
  isPitchBlack: false,
};

const logoKindLabels = {
  emblem: "Round logo",
  wordmark: "Wordmark image",
} as const;

type TweakKey = "headerHeight" | "logoWidth" | "teamNameSize" | "teamSpacing";

const fields: {
  key: TweakKey;
  label: string;
  min: number;
  max: number;
}[] = [
  { key: "headerHeight", label: "Header row height", min: 48, max: 600 },
  { key: "logoWidth", label: "Press logo size", min: 60, max: 400 },
  { key: "teamNameSize", label: "Team name size", min: 14, max: 40 },
  { key: "teamSpacing", label: "Team row spacing", min: 0, max: 96 },
];

type FooterTweaksProps = {
  children: ReactNode;
};

// A review tool for the team, so it is English only and shown in development
// only (the parent decides). It writes CSS variables that the footer styles
// read; a value left at its default is not written, so the footer's own
// responsive sizes still apply.
export default function FooterTweaks({ children }: FooterTweaksProps) {
  const [isOpen, setOpen] = useState(false);
  const [values, setValues] = useState<TweakValues>(defaults);

  const vars: Record<string, string> = {};

  if (values.headerHeight !== defaults.headerHeight) {
    vars["--top-height"] = `${values.headerHeight}px`;
  }

  if (values.logoWidth !== defaults.logoWidth) {
    vars["--logo-width"] = `${values.logoWidth}px`;
  }

  if (values.teamNameSize !== defaults.teamNameSize) {
    vars["--team-name-size"] = `${values.teamNameSize}px`;
  }

  if (values.teamSpacing !== defaults.teamSpacing) {
    vars["--team-spacing"] = `${values.teamSpacing}px`;
  }

  // The stylesheet shows the emblem unless told otherwise.
  if (values.logoKind !== "emblem") {
    vars["--logo-emblem-display"] = "none";
  }

  if (values.logoKind === "wordmark") {
    vars["--logo-wordmark-display"] = "block";
  }

  // Light version of the block: the site's own light colours.
  if (values.isInverted) {
    vars["--card-bg"] = "var(--background)";
    vars["--card-fg"] = "var(--foreground)";
    vars["--card-muted"] = "var(--field-label)";
    vars["--card-rule"] = "var(--border-subtle)";
    vars["--logo-filter"] = "none";
  }

  // Pure black instead of the sticker's softer #231f20, for the dark version.
  if (!values.isInverted && values.isPitchBlack) {
    vars["--card-bg"] = "#000";
  }

  if (values.logoAlign === "left") {
    vars["--logo-justify"] = "flex-start";
  }

  if (values.logoAlign === "right") {
    vars["--logo-justify"] = "flex-end";
  }

  return (
    <div className={styles.scope} style={vars as CSSProperties}>
      {children}
      <div className={`${styles.panel} type-mono`} lang="en">
        {isOpen ? (
          <div role="group" aria-label="Footer controls" className={styles.box}>
            <div className={styles.heading}>
              <strong>Footer controls</strong>
              <button
                type="button"
                className={styles.button}
                aria-expanded
                onClick={() => setOpen(false)}
              >
                Hide
              </button>
            </div>
            <fieldset className={styles.choice}>
              <legend>Press logo</legend>
              {(["emblem", "wordmark"] as const).map((kind) => (
                <label key={kind}>
                  <input
                    type="radio"
                    name="footer-logo-kind"
                    checked={values.logoKind === kind}
                    onChange={() => setValues({ ...values, logoKind: kind })}
                  />
                  {logoKindLabels[kind]}
                </label>
              ))}
            </fieldset>
            <fieldset className={styles.choice}>
              <legend>Logo position</legend>
              {(["left", "center", "right"] as const).map((align) => (
                <label key={align}>
                  <input
                    type="radio"
                    name="footer-logo-align"
                    checked={values.logoAlign === align}
                    onChange={() => setValues({ ...values, logoAlign: align })}
                  />
                  {alignLabels[align]}
                </label>
              ))}
            </fieldset>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={values.isInverted}
                onChange={(event) =>
                  setValues({ ...values, isInverted: event.target.checked })
                }
              />
              Invert colors
            </label>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={values.isPitchBlack}
                disabled={!(!values.isInverted)}
                onChange={(event) =>
                  setValues({ ...values, isPitchBlack: event.target.checked })
                }
              />
              Pitch black <span className={styles.hint}>(dark version only)</span>
            </label>
            {fields.map(({ key, label, min, max }) => (
              <label key={key} className={styles.field}>
                <span>{label}</span>
                <span className={styles.slider}>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={1}
                    value={values[key]}
                    aria-valuetext={`${values[key]}px`}
                    onChange={(event) =>
                      setValues({ ...values, [key]: Number(event.target.value) })
                    }
                  />
                  <output>{values[key]}px</output>
                </span>
              </label>
            ))}
            <CopyConfigButton
              source="Footer controls"
              values={values}
              className={styles.button}
            />
            <button
              type="button"
              className={styles.button}
              onClick={() => setValues(defaults)}
            >
              Reset
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={styles.button}
            aria-expanded={false}
            onClick={() => setOpen(true)}
          >
            Footer controls
          </button>
        )}
      </div>
    </div>
  );
}
