"use client";

import {useState} from "react";
import CopyConfigButton from "../../components/site-footer/CopyConfigButton";
import styles from "./variants.module.scss";

type Motion = {id: string; label: string};

// THROWAWAY: review control for the motion options. Collapsed to one button,
// like the footer controls, and opened on click. Bottom left, since the footer
// controls own the bottom right.
export default function NewsControls({
  motions,
  current,
}: {
  motions: readonly Motion[];
  current: string;
}) {
  const [isOpen, setOpen] = useState(false);

  return (
    <div className={`${styles.controls} type-mono`} lang="en">
      {isOpen ? (
        <div role="group" aria-label="News controls" className={styles.controlsBox}>
          <div className={styles.controlsHeading}>
            <strong>News controls</strong>
            <button
              type="button"
              className={styles.controlsButton}
              aria-expanded
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>
          {motions.map(({id, label}) => (
            <a
              key={id}
              href={`?m=${id}`}
              aria-current={current === id ? "page" : undefined}
            >
              {label}
            </a>
          ))}
          <CopyConfigButton
            source="News controls"
            values={{motion: current}}
            className={styles.controlsButton}
          />
        </div>
      ) : (
        <button
          type="button"
          className={styles.controlsButton}
          aria-expanded={false}
          onClick={() => setOpen(true)}
        >
          News controls
        </button>
      )}
    </div>
  );
}
