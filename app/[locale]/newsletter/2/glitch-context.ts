import {createContext} from "react";
import {DEFAULT_SETTINGS} from "./draw";

// Carries the controls' choices to the art, past the server-rendered page between them.
export const GlitchContext = createContext({
  settings: DEFAULT_SETTINGS,
  replayCount: 0,
});
