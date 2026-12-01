import type {CityId, NoteId, PageId} from "./map-nodes";

// The translated text of the map.
export type MapContent = {
  phrases: string[];
  notes: Record<NoteId, string>;
  cityNames: Record<CityId, string>;
  pageNames: Record<PageId, string>;
  shopButtonLabel: string;
};
