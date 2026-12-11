"use client";

import {useState} from "react";
import styles from "./studio.module.scss";

type ConfigActionsProps = {
  // The current settings, as they are copied.
  settings: object;
  onReset: () => void;
};

// Copy and reset buttons for the foot of a studio sidebar.
export default function ConfigActions({settings, onReset}: ConfigActionsProps) {
  const config = JSON.stringify(settings, null, 2);
  // What happened to the last copy; it no longer applies once the settings change.
  const [copy, setCopy] = useState({config: "", message: ""});

  const copyConfig = async () => {
    try {
      await navigator.clipboard.writeText(config);
      setCopy({config, message: "Copied."});
    } catch {
      // The clipboard can be refused, for example on a plain http address.
      setCopy({config, message: `Could not copy. Select it here: ${config}`});
    }
  };

  return (
    <>
      <button type="button" className={styles.button} onClick={copyConfig}>
        Copy config
      </button>
      <button type="button" className={styles.button} onClick={onReset}>
        Reset
      </button>
      <output>{copy.config === config ? copy.message : ""}</output>
    </>
  );
}
