// THROWAWAY: pictures that can be placed on the card from the review panel.
export const ART_OPTIONS = [
  {id: "bollards", label: "Mooring bollards"},
  {id: "tea", label: "Sticker: tea glass"},
  {id: "window", label: "Sticker: window and basket"},
  {id: "photoTram", label: "Photo sticker: tram tracks"},
  {id: "photoHead", label: "Photo sticker: stone head"},
  {id: "photoDoor", label: "Photo sticker: door"},
] as const;

export type ArtId = (typeof ART_OPTIONS)[number]["id"];

/** Centre of a picture as a percentage of the card's width and height. */
export type ArtPosition = {x: number; y: number};

// THROWAWAY: the site's own fonts, for the headline. Weights are the ones the
// project loads for each family.
export const HEADLINE_FONTS = [
  {
    id: "pressed",
    label: "Pressed",
    family: "var(--font-family-title)",
    weight: 400,
  },
  {
    id: "crit",
    label: "Crit (semibold)",
    family: "var(--font-family-crit)",
    weight: 600,
  },
  {
    id: "critMono",
    label: "Crit Mono",
    family: "var(--font-family-mono)",
    weight: 300,
  },
  {
    id: "crimson",
    label: "Crimson Text (bold)",
    family: "var(--font-family-body)",
    weight: 700,
  },
] as const;

export type HeadlineFontId = (typeof HEADLINE_FONTS)[number]["id"];

// THROWAWAY: review settings for the /newsletter4 controls. Delete with
// Newsletter4Controls once the values are chosen and hard-coded in the SCSS.
export type Settings = {
  sheet: string;
  page: string;
  showTop: boolean;
  showBottom: boolean;
  showLeft: boolean;
  showRight: boolean;
  /** Degrees the whole flyer is tilted. */
  tilt: number;
  shadow: number;
  /** Percent of the default size. */
  burstSize: number;
  titleSize: number;
  headlineFont: HeadlineFontId;
  /** Pictures shown on the card; later entries sit on top of earlier ones. */
  art: ArtId[];
  /** Where each picture sits. Kept for hidden ones so they return in place. */
  positions: Record<ArtId, ArtPosition>;
  /** Percent of the default picture size. */
  artSize: number;
};

export const DEFAULT_SETTINGS: Settings = {
  sheet: "#e9e9e9",
  page: "#ffffff",
  showTop: true,
  showBottom: true,
  showLeft: true,
  showRight: true,
  tilt: 0,
  shadow: 0.4,
  burstSize: 100,
  titleSize: 100,
  headlineFont: "crit",
  art: ["photoTram", "bollards", "photoHead", "photoDoor"],
  positions: {
    bollards: {x: 27.76, y: 17.05},
    tea: {x: 24.12, y: 82.91},
    window: {x: 44, y: 58},
    photoTram: {x: 8.94, y: 77.73},
    photoHead: {x: 41.3, y: 56.55},
    photoDoor: {x: 19.89, y: 48.02},
  },
  artSize: 70,
};
