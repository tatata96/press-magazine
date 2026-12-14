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
  logoKind: "wordmark" | "emblem";
  logoAlign: "left" | "center" | "right";
  logoWidth: number;
  teamNameSize: number;
  rowSpacing: number;
  isInverted: boolean;
  isPitchBlack: boolean;
  hasExtraRow: boolean;
};

const defaults: TweakValues = {
  logoKind: "emblem",
  logoAlign: "center",
  logoWidth: 132,
  teamNameSize: 22,
  rowSpacing: 54,
  isInverted: false,
  isPitchBlack: false,
  hasExtraRow: true,
};

const logoKindLabels = {
  wordmark: "Wordmark image",
  emblem: "Round logo",
} as const;

type RangeKey = "logoWidth" | "teamNameSize" | "rowSpacing";

const fields: { key: RangeKey; label: string; min: number; max: number }[] = [
  { key: "logoWidth", label: "Press logo size", min: 60, max: 600 },
  { key: "teamNameSize", label: "Team name size", min: 14, max: 40 },
  { key: "rowSpacing", label: "Row spacing", min: 8, max: 96 },
];

type LedgerTweaksProps = {
  children: ReactNode;
};

// Review tool for the ledger footer, shown in every environment. Like
// FooterTweaks it writes CSS variables, and leaves defaults unwritten so the
// stylesheet's own sizes apply.
export default function LedgerTweaks({ children }: LedgerTweaksProps) {
  const [isOpen, setOpen] = useState(false);
  const [values, setValues] = useState<TweakValues>(defaults);

  const vars: Record<string, string> = {};

  if (values.logoKind === "wordmark") {
    vars["--logo-wordmark-display"] = "block";
    vars["--logo-emblem-display"] = "none";
  }

  if (values.logoAlign === "left") {
    vars["--logo-justify"] = "flex-start";
  }

  if (values.logoAlign === "right") {
    vars["--logo-justify"] = "flex-end";
    vars["--contact-logo-justify"] = "flex-end";
  }

  // Without the extra row the logo moves into the contact row, at the right.
  if (!values.hasExtraRow) {
    vars["--extra-row-display"] = "none";
    vars["--contact-logo-display"] = "flex";
  }

  // Dark version of the footer, matching footer 1's colours.
  if (values.isInverted) {
    // Pure black instead of the sticker's softer #231f20, if asked for.
    vars["--ledger-bg"] = values.isPitchBlack ? "#000" : "#231f20";
    vars["--ledger-fg"] = "#fafcfb";
    vars["--ledger-muted"] = "#a9a5a6";
    vars["--ledger-rule"] = "#4a4647";
    vars["--logo-filter"] = "invert(1)";
  }

  if (values.logoWidth !== defaults.logoWidth) {
    vars["--logo-width"] = `${values.logoWidth}px`;
  }

  if (values.teamNameSize !== defaults.teamNameSize) {
    vars["--team-name-size"] = `${values.teamNameSize}px`;
  }

  if (values.rowSpacing !== defaults.rowSpacing) {
    vars["--row-spacing"] = `${values.rowSpacing}px`;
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
              {(["wordmark", "emblem"] as const).map((kind) => (
                <label key={kind}>
                  <input
                    type="radio"
                    name="ledger-logo-kind"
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
                    name="ledger-logo-align"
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
                checked={values.hasExtraRow}
                onChange={(event) =>
                  setValues({ ...values, hasExtraRow: event.target.checked })
                }
              />
              Extra row
            </label>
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
                disabled={!(values.isInverted)}
                onChange={(event) =>
                  setValues({ ...values, isPitchBlack: event.target.checked })
                }
              />
              Pitch black <span className={styles.hint}>(inverted only)</span>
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
              source="Ledger footer controls"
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
