// The arrangements of the poster generator, as rows of cells. A hidden piece is simply left
// out, and its neighbours grow into the room, so no arrangement can leave a gap.

export const MENU = ["about", "newsletter", "shop", "account"] as const;

export const PIECES = [
  {id: "cover", name: "Draggable cover"},
  {id: "envelope", name: "Envelope"},
  {id: "emblem", name: "Round emblem"},
  {id: "logotype", name: "Press logo"},
  {id: "photo", name: "Photo"},
  {id: "statement", name: "Statement strip"},
] as const;

export type MenuId = (typeof MENU)[number];
export type PieceId = (typeof PIECES)[number]["id"];
export type CellId = MenuId | Exclude<PieceId, "cover">;
export type Screen = "wide" | "tall";
export type PieceChoice = Record<PieceId, boolean>;

export type Cell = {
  id: CellId;
  // The share of its row's width.
  grow: number;
};

export type Row = {
  // The share of the height. A row of height 0 is as tall as its contents.
  grow: number;
  cells: Cell[];
};

export type Layout = {
  id: "stacked" | "grid";
  name: string;
  // What the layout opens with.
  pieces: PieceChoice;
  spacing: number;
  isMonochrome: boolean;
  // Menu words drawn white on black.
  darkWords: MenuId[];
  rows: Record<Screen, Row[]>;
};

function cell(id: CellId, grow = 1): Cell {
  return {id, grow};
}

function row(grow: number, ...cells: Cell[]): Row {
  return {grow, cells};
}

const statement = row(0, cell("statement"));

const stackedRows = [
  row(1, cell("emblem", 0.3), cell("about")),
  statement,
  row(1, cell("newsletter"), cell("envelope", 0.3)),
  row(1, cell("shop"), cell("logotype", 0.5)),
  row(1, cell("account"), cell("photo", 0.35)),
];

export const LAYOUTS: Layout[] = [
  {
    id: "stacked",
    name: "Stacked",
    pieces: {
      cover: true,
      envelope: false,
      emblem: false,
      logotype: false,
      photo: false,
      statement: true,
    },
    spacing: 0,
    isMonochrome: false,
    darkWords: [],
    rows: {wide: stackedRows, tall: stackedRows},
  },
  {
    id: "grid",
    name: "Grid",
    pieces: {
      cover: true,
      envelope: false,
      emblem: false,
      logotype: true,
      photo: true,
      statement: false,
    },
    spacing: 32,
    isMonochrome: true,
    darkWords: ["about", "shop"],
    rows: {
      wide: [
        row(
          1,
          cell("about", 2),
          cell("emblem", 0.4),
          cell("logotype", 1.6),
        ),
        statement,
        row(1, cell("envelope"), cell("newsletter", 3)),
        row(1, cell("shop", 2), cell("photo"), cell("account")),
      ],
      tall: [
        row(1, cell("about")),
        row(1, cell("emblem", 0.3), cell("logotype")),
        row(1, cell("newsletter")),
        statement,
        row(1, cell("envelope"), cell("shop")),
        row(1, cell("photo"), cell("account")),
      ],
    },
  },
];

// The rows of a layout with the hidden pieces, and any row they leave empty, taken out.
export function getVisibleRows(
  layout: Layout,
  screen: Screen,
  pieces: PieceChoice,
): Row[] {
  const isMenu = (id: CellId): id is MenuId =>
    MENU.some((menuId) => menuId === id);

  return layout.rows[screen]
    .map(({grow, cells}) => ({
      grow,
      cells: cells.filter(({id}) => isMenu(id) || pieces[id]),
    }))
    .filter(({cells}) => cells.length > 0);
}
