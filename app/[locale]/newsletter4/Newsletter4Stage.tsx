"use client";

import {useState} from "react";
import type {CSSProperties, ReactNode} from "react";
import {readableOn} from "../newsletter3/settings";
import Newsletter4Controls from "./Newsletter4Controls";
import {ArtContext} from "./ArtLayer";
import {DEFAULT_SETTINGS, HEADLINE_FONTS} from "./settings";
import type {Settings} from "./settings";
import styles from "./newsletter4.module.scss";

const onOff = (value: boolean) => (value ? "on" : "off");

// THROWAWAY: holds the review settings and applies them as CSS variables and
// data attributes, so the server-rendered page content can stay a server
// component.
export default function Newsletter4Stage({children}: {children: ReactNode}) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const font =
    HEADLINE_FONTS.find(({id}) => id === settings.headlineFont) ??
    HEADLINE_FONTS[0];

  const vars = {
    "--sheet-color": settings.sheet,
    "--sheet-ink": readableOn(settings.sheet),
    "--page-color": settings.page,
    "--tilt": `${settings.tilt}deg`,
    "--shadow-alpha": settings.shadow,
    "--burst-scale": settings.burstSize / 100,
    "--title-scale": settings.titleSize / 100,
    "--headline-font": font.family,
    "--headline-weight": font.weight,
    "--art-scale": settings.artSize / 100,
  } as CSSProperties;

  return (
    <main
      className={styles.main}
      style={vars}
      data-top={onOff(settings.showTop)}
      data-bottom={onOff(settings.showBottom)}
      data-left={onOff(settings.showLeft)}
      data-right={onOff(settings.showRight)}
    >
      <ArtContext.Provider
        value={{
          art: settings.art,
          positions: settings.positions,
          onMove: (id, position) =>
            setSettings((current) => ({
              ...current,
              positions: {...current.positions, [id]: position},
            })),
          onRaise: (id) =>
            setSettings((current) => ({
              ...current,
              art: [...current.art.filter((item) => item !== id), id],
            })),
        }}
      >
        {children}
      </ArtContext.Provider>
      <Newsletter4Controls
        settings={settings}
        onChange={setSettings}
        onReset={() => setSettings(DEFAULT_SETTINGS)}
      />
    </main>
  );
}
