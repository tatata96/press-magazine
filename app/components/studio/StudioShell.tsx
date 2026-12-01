"use client";

import {useState} from "react";
import type {ReactNode} from "react";
import styles from "./studio.module.scss";

type StudioShellProps = {
  // Draws the design, placing the replay and controls buttons where they suit it.
  children: (actions: ReactNode) => ReactNode;
  controls: ReactNode;
  onReplay: () => void;
};

// A design beside a sidebar for trying out its options. This is a tool for the team, not
// site copy, so it is written in English only.
export default function StudioShell({
  children,
  controls,
  onReplay,
}: StudioShellProps) {
  // Closed at first, so the design is seen on its own.
  const [isOpen, setOpen] = useState(false);
  // Outside the sidebar, so the animation can be replayed with the sidebar closed.
  const actions = (
    <div className={`${styles.actions} type-mono`} lang="en">
      <button
        type="button"
        className={styles.button}
        aria-label="Replay animation"
        onClick={onReplay}
      >
        <span aria-hidden="true">↻</span> Replay
      </button>
      {!isOpen && (
        <button
          type="button"
          className={styles.button}
          aria-expanded={false}
          onClick={() => setOpen(true)}
        >
          Controls
        </button>
      )}
    </div>
  );

  return (
    <div className={styles.studio}>
      <div className={styles.stage}>{children(actions)}</div>

      {isOpen && (
        <aside
          className={`${styles.sidebar} type-mono`}
          aria-label="Design controls"
          lang="en"
        >
          <div className={styles.heading}>
            <h2>Controls</h2>
            <button
              type="button"
              className={styles.button}
              aria-expanded
              onClick={() => setOpen(false)}
            >
              Hide
            </button>
          </div>
          {controls}
        </aside>
      )}
    </div>
  );
}
