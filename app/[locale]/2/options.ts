// The choices of the poster generator, and what it opens with.

export const WORD_FONTS = [
  // The capital height of each, in ems, and the room for marks above its capitals let its
  // words fill their cells.
  {id: "pressed", name: "Pressed", capRatio: 0.784, markAboveSpace: 22},
  {id: "serif", name: "Crimson", capRatio: 0.646, markAboveSpace: 38},
  {id: "crit", name: "Crit", capRatio: 0.71, markAboveSpace: 30},
] as const;

export type WordFont = (typeof WORD_FONTS)[number]["id"];

export const ENTRANCES = [
  {id: "rise", name: "Words rise"},
  {id: "blocks", name: "Block by block"},
  {id: "none", name: "None"},
] as const;

export type Entrance = (typeof ENTRANCES)[number]["id"];

export const DEFAULTS = {
  layout: "grid",
  font: "crit",
  entrance: "blocks",
  coverPhoto: "/images/newsletter/newsletter-7.jpg",
  photo: "/images/newsletter/newsletter-12.jpg",
  // Percent of the designed size, and degrees.
  coverSize: 105,
  coverTilt: -10,
} as const;

export const PHOTOS = Array.from(
  {length: 13},
  (_, index) => `/images/newsletter/newsletter-${index + 1}.jpg`,
);

// Where to keep the crop of a photo whose subject is far from its centre.
export const PHOTO_FOCUS: Record<string, string> = {
  "/images/newsletter/newsletter-10.jpg": "50% 14%",
};
