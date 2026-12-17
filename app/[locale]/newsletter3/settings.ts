// THROWAWAY: review settings for the /newsletter3 controls. Delete with
// Newsletter3Controls once the values are chosen and hard-coded in the SCSS.
export const BACKGROUNDS = [
  {id: "none", label: "None (white)"},
  {id: "board", label: "Cardboard and tape"},
  {id: "collage", label: "Photo collage"},
  {id: "dots", label: "Dot sheet"},
  {id: "scribble", label: "Marker scribbles"},
  {id: "type", label: "Type wall"},
  {id: "photo", label: "Full photo"},
] as const;

// Photos that hold up cropped to a wide screen (all are portrait), with where to
// anchor the crop.
export const FULL_PHOTOS = [
  {n: 9, label: "Tram tracks", position: "50% 55%"},
  {n: 12, label: "Stone head", position: "50% 45%"},
  {n: 4, label: "Lion statue", position: "50% 30%"},
  {n: 5, label: "Night lights", position: "50% 8%"},
  {n: 2, label: "Studio (grey)", position: "50% 40%"},
] as const;

export type BackgroundId = (typeof BACKGROUNDS)[number]["id"];

export type Settings = {
  headBand: string;
  nameBand: string;
  emailBand: string;
  countryBand: string;
  submitBand: string;
  gap: number;
  width: number;
  /** Space between a band's left and right edges and its content, in px. */
  sideMargin: number;
  shadow: number;
  logoSize: number;
  background: BackgroundId;
  /** Which FULL_PHOTOS entry the "photo" background shows. */
  photo: number;
};

export const DEFAULT_SETTINGS: Settings = {
  headBand: "#ffffff",
  nameBand: "#ffffff",
  emailBand: "#ffffff",
  countryBand: "#ffffff",
  submitBand: "#ffffff",
  gap: 0,
  width: 1056,
  sideMargin: 18,
  shadow: 0,
  logoSize: 42,
  background: "photo",
  photo: 9,
};

// Black or white text, whichever contrasts more with the band colour.
export function readableOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;

    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  return luminance > 0.179 ? "#141414" : "#ffffff";
}
