// Values for the cover's scroll motion. Mutable so CoverTuningPanel can adjust them live.
export const COVER_TUNING_EVENT = "cover-tuning";

export const coverTuning = {
  // Between the cover's closing edge and the photos that follow it up, in px.
  gap: 64,
  // How far the cover moves up for each pixel scrolled while it closes (0 to under 1).
  drift: 0.3,
  // How far through the scroll the cover is fully closed (0 to 1). Below 1 the edge outruns the photos.
  closedBy: 1,
  // Where the final snap starts, as a share of the closing.
  snapFrom: 0.9,
  // How sharp the snap is. 1 is linear; higher front-loads the motion.
  snapPower: 3,
  // Scroll, in px, the closed line stays whole before it narrows.
  lineHold: 150,
  // Scroll, in px, it takes to narrow from both ends to nothing.
  lineShrink: 200,
};

export type CoverTuningKey = keyof typeof coverTuning;

export const setCoverTuning = (key: CoverTuningKey, value: number) => {
  coverTuning[key] = value;
  window.dispatchEvent(new Event(COVER_TUNING_EVENT));
};
