// The typefaces the large phrases can be set in.
export const HEADLINE_FONTS = [
  {id: "serif", name: "Crimson"},
  {id: "pressed", name: "Pressed"},
  {id: "crit", name: "Crit"},
] as const;

export type HeadlineFont = (typeof HEADLINE_FONTS)[number]["id"];
