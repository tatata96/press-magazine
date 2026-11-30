import type {MenuId} from "./layouts";

// The translated text of the poster.
export type PosterContent = {
  siteName: string;
  issue: string;
  statement: string;
  navigationLabel: string;
  logoAlt: string;
  menu: Record<MenuId, string>;
  email: string | null;
  privacy: string;
  shippingAndReturns: string;
};
