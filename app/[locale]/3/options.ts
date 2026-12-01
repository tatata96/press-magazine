// The choices of the text and image generator.

export const WORD_FONTS = [
  {id: "pressed", name: "Pressed"},
  {id: "serif", name: "Crimson"},
  {id: "crit", name: "Crit"},
] as const;

export type WordFont = (typeof WORD_FONTS)[number]["id"];

export const PHOTOS = Array.from(
  {length: 13},
  (_, index) => `/images/newsletter/newsletter-${index + 1}.jpg`,
);

// The images the page opens with, from left to right.
export const DEFAULT_PHOTOS = [1, 3, 11, 5, 10, 9].map(
  (number) => `/images/newsletter/newsletter-${number}.jpg`,
);

export const TEXT_LENGTHS = [
  {id: "short", name: "Short line"},
  {id: "long", name: "About paragraph"},
] as const;

export type TextLength = (typeof TEXT_LENGTHS)[number]["id"];

export const ALIGNMENTS = [
  {id: "center", name: "Centred"},
  {id: "left", name: "Left"},
] as const;

export type Alignment = (typeof ALIGNMENTS)[number]["id"];

export const ENTRANCES = [
  {id: "steps", name: "One by one"},
  {id: "none", name: "None"},
] as const;

export type Entrance = (typeof ENTRANCES)[number]["id"];
