"use client";

import {useState} from "react";
import type {CSSProperties, ReactNode} from "react";
import Backdrop from "./Backdrop";
import Newsletter3Controls from "./Newsletter3Controls";
import {DEFAULT_SETTINGS, readableOn} from "./settings";
import type {Settings} from "./settings";
import styles from "./newsletter3.module.scss";

// THROWAWAY: holds the review settings and applies them as CSS variables, so the
// server-rendered page content can stay a server component.
export default function Newsletter3Stage({
  children,
  backdropWord,
}: {
  children: ReactNode;
  /** The word the type-wall background repeats. */
  backdropWord: string;
}) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const vars = {
    "--band-head": settings.headBand,
    "--band-name": settings.nameBand,
    "--band-email": settings.emailBand,
    "--band-country": settings.countryBand,
    "--band-submit": settings.submitBand,
    "--fg-head": readableOn(settings.headBand),
    "--fg-name": readableOn(settings.nameBand),
    "--fg-email": readableOn(settings.emailBand),
    "--fg-country": readableOn(settings.countryBand),
    "--fg-submit": readableOn(settings.submitBand),
    "--band-gap": `${settings.gap}px`,
    "--band-width": `${settings.width}px`,
    "--band-side": `${settings.sideMargin}px`,
    "--shadow-alpha": settings.shadow,
    "--logo-size": `${settings.logoSize}px`,
  } as CSSProperties;

  return (
    <main className={styles.main} style={vars}>
      <Backdrop
        kind={settings.background}
        word={backdropWord}
        photo={settings.photo}
      />
      {children}
      <Newsletter3Controls
        settings={settings}
        onChange={setSettings}
        onReset={() => setSettings(DEFAULT_SETTINGS)}
      />
    </main>
  );
}
