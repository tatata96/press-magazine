// Where everything sits on the map. Positions are the centre of a node's pin, in percent
// of the map; widths are in percent of the map's width. "wide" is the desktop arrangement
// and "tall" the phone one.
//
// The pin shows what a node holds: an outlined square for a picture that is a link, an
// outlined circle for a picture that is not, a filled circle for text, a filled square for a
// place and a pixel heart for the magazine's home city.
//
// Cities keep roughly their real directions from one another, with distances squeezed to
// bring Istanbul towards the middle.

type Position = {x: number; y: number};

type PicturePosition = Position & {width: number};

export type CityId =
  "istanbul" | "paris" | "milan" | "london" | "berlin" | "newYork";

export type NoteId = "issue" | "intro";

export type PageId = "about" | "newsletter" | "shop";

export type NoteNode = {
  kind: "note";
  id: NoteId;
  wide: Position;
  tall: Position;
};

export type CityNode = {
  kind: "city";
  id: CityId;
  // The city the magazine is made in.
  isHome?: boolean;
  wide: Position;
  tall: Position;
};

type Art =
  | {
      type: "photo";
      src: string;
      shape: "landscape" | "portrait" | "even";
      // The part of the photo to keep when it is cropped to the shape.
      focus?: string;
    }
  // The round Press logo, a drawn envelope, and a button with words on it.
  | {type: "emblem"}
  | {type: "envelope"}
  | {type: "button"};

export type PictureNode = {
  kind: "picture";
  id: string;
  // The corner of the picture that its pin touches.
  corner: "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
  art: Art;
  // The page the picture opens; pictures without one are decoration.
  page?: PageId;
  wide: PicturePosition;
  // Left out where a phone has no room for the picture.
  tall?: PicturePosition;
};

export type MapNode = NoteNode | CityNode | PictureNode;

export const NODES: MapNode[] = [
  {
    kind: "note",
    id: "issue",
    wide: {x: 86.5, y: 6},
    tall: {x: 72, y: 3},
  },
  {
    kind: "note",
    id: "intro",
    wide: {x: 3, y: 90},
    tall: {x: 6, y: 93},
  },
  {
    kind: "picture",
    id: "about",
    corner: "topLeft",
    art: {type: "emblem"},
    page: "about",
    wide: {x: 3, y: 5, width: 4.8},
    tall: {x: 6, y: 5, width: 10},
  },
  {
    kind: "picture",
    id: "window",
    corner: "topLeft",
    art: {
      type: "photo",
      src: "/images/newsletter/newsletter-8.jpg",
      shape: "portrait",
    },
    wide: {x: 31, y: 29, width: 10},
    tall: {x: 63, y: 15, width: 20},
  },
  {
    kind: "picture",
    id: "newsletter",
    corner: "topRight",
    art: {type: "envelope"},
    page: "newsletter",
    wide: {x: 96, y: 28, width: 7.2},
    tall: {x: 95, y: 41, width: 12},
  },
  {
    kind: "picture",
    id: "waterfront",
    corner: "bottomRight",
    art: {
      type: "photo",
      src: "/images/newsletter/newsletter-5.jpg",
      shape: "landscape",
    },
    wide: {x: 57, y: 95, width: 13},
    tall: {x: 34, y: 76, width: 24},
  },
  {
    kind: "picture",
    id: "shop",
    corner: "topLeft",
    art: {type: "button"},
    page: "shop",
    wide: {x: 69, y: 73, width: 10},
    // Far enough left for the button to stay on the narrowest phones.
    tall: {x: 60, y: 62, width: 26},
  },
  {
    kind: "picture",
    id: "tramway",
    corner: "topRight",
    art: {
      type: "photo",
      src: "/images/newsletter/newsletter-9.jpg",
      shape: "portrait",
    },
    wide: {x: 97, y: 56, width: 11},
  },
  {
    kind: "picture",
    id: "glass-door",
    corner: "topLeft",
    art: {
      type: "photo",
      src: "/images/newsletter/newsletter-11.jpg",
      shape: "even",
    },
    wide: {x: 65, y: 8, width: 11},
  },
  {
    kind: "city",
    id: "istanbul",
    isHome: true,
    wide: {x: 61, y: 67},
    tall: {x: 36, y: 63},
  },
  {
    kind: "city",
    id: "paris",
    wide: {x: 29, y: 60},
    tall: {x: 17, y: 40},
  },
  {
    kind: "city",
    id: "milan",
    wide: {x: 43, y: 66},
    tall: {x: 40, y: 47},
  },
  {
    kind: "city",
    id: "london",
    wide: {x: 15, y: 40},
    tall: {x: 10, y: 23},
  },
  {
    kind: "city",
    id: "berlin",
    wide: {x: 50, y: 25},
    tall: {x: 38, y: 19},
  },
  {
    kind: "city",
    id: "newYork",
    wide: {x: 6, y: 61},
    tall: {x: 7, y: 53},
  },
];

// The lines of each arrangement, as pairs of node ids. A phone has fewer, so they have room
// between them.
export const LINES: Record<"wide" | "tall", [string, string][]> = {
  wide: [
    ["newYork", "london"],
    ["newYork", "paris"],
    ["london", "paris"],
    ["london", "berlin"],
    ["paris", "milan"],
    ["paris", "berlin"],
    ["berlin", "milan"],
    ["berlin", "istanbul"],
    ["milan", "istanbul"],
    ["about", "london"],
    ["about", "window"],
    ["window", "berlin"],
    ["glass-door", "berlin"],
    ["glass-door", "issue"],
    ["glass-door", "istanbul"],
    ["issue", "newsletter"],
    ["newsletter", "istanbul"],
    ["newsletter", "tramway"],
    ["tramway", "shop"],
    ["istanbul", "shop"],
    ["istanbul", "waterfront"],
    ["waterfront", "milan"],
    ["waterfront", "intro"],
    ["intro", "newYork"],
  ],
  tall: [
    ["about", "london"],
    ["london", "berlin"],
    ["berlin", "window"],
    ["window", "issue"],
    ["london", "paris"],
    ["paris", "milan"],
    ["milan", "newsletter"],
    ["newYork", "london"],
    ["milan", "istanbul"],
    ["istanbul", "shop"],
    ["istanbul", "waterfront"],
    ["waterfront", "intro"],
    ["intro", "newYork"],
  ],
};
