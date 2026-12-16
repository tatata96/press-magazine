import {BLOCK_COLUMNS} from "../entrance";
import {getNoise} from "../noise";

// One whole loop, after which the art repeats.
const LOOP_SECONDS = 28;
// How far slices jump sideways, as a share of the full jump.
const SLICE_JUMP = 0.4;

// What the controls change.
export type GlitchSettings = {
  // How long a shape takes to settle, and in how many hard steps.
  glitchSeconds: number;
  steps: number;
  // How often slices turn into a pattern, in percent.
  patterns: number;
  // Off leaves the photo shapes black.
  showPhotos: boolean;
};

export const DEFAULT_SETTINGS: GlitchSettings = {
  glitchSeconds: 0.6,
  steps: 16,
  patterns: 25,
  showPhotos: true,
};

// The art is divided into the same ten columns as the first version.
const COLUMNS = 10;
const PHOTO_RATIO = 2400 / 3272;
const NARROW_WIDTH = 600;
const PATTERN_CELL = 10;

type Rect = {x: number; y: number; width: number; height: number};

type Size = {width: number; height: number};

// One place on the page: how many things appear there in a loop, and when the first does.
type Shape = {seed: number; turnsPerLoop: number; delay: number} & (
  | {kind: "block"; column: number}
  | {
      kind: "photo";
      side: "left" | "right";
      // From the top (0) to the bottom (1) of the room there is.
      at: number;
      // null is a black shape.
      sequence: (HTMLImageElement | null)[];
    }
);

export function createShapes(
  leftPhotos: [HTMLImageElement, HTMLImageElement],
  rightPhotos: [HTMLImageElement, HTMLImageElement],
): Shape[] {
  const blocks: Shape[] = BLOCK_COLUMNS.map((column, seed) => ({
    kind: "block",
    column,
    seed,
    turnsPerLoop: 4 + Math.floor(getNoise(seed, 1) * 4),
    delay: getNoise(seed, 2) * 1.2,
  }));

  return [
    ...blocks,
    {
      kind: "photo",
      side: "left",
      seed: 20,
      turnsPerLoop: 4,
      delay: 0.2,
      at: 0.65,
      sequence: [leftPhotos[0], null, leftPhotos[1], null],
    },
    {
      kind: "photo",
      side: "right",
      seed: 21,
      turnsPerLoop: 4,
      delay: 0.6,
      at: 0.3,
      sequence: [rightPhotos[0], null, rightPhotos[1], null],
    },
  ];
}

// Blocks change height and place with each appearance; photos stay put.
function getShapeRect(shape: Shape, turn: number, art: Size): Rect {
  const column = art.width / COLUMNS;

  if (shape.kind === "photo") {
    // Narrow screens give the photos three columns, at the very edges.
    const isNarrow = art.width < NARROW_WIDTH;
    const span = column * (isNarrow ? 3 : 2);
    const wideStart = shape.side === "left" ? 1 : 7;
    const narrowStart = shape.side === "left" ? 0 : 7;
    const width = Math.min(span * 0.9, art.height * 0.5 * PHOTO_RATIO);
    const height = width / PHOTO_RATIO;

    return {
      x: (isNarrow ? narrowStart : wideStart) * column + (span - width) / 2,
      y: (art.height - height) * shape.at,
      width,
      height,
    };
  }

  const height = art.height * (0.1 + getNoise(shape.seed, turn * 3 + 5) * 0.3);

  return {
    x: shape.column * column,
    y: getNoise(shape.seed, turn * 3 + 6) * (art.height - height),
    width: column,
    height,
  };
}

function paintShape(
  context: CanvasRenderingContext2D,
  rect: Rect,
  photo: HTMLImageElement | null,
) {
  // A photo that has not loaded yet shows as black.
  if (photo?.complete && photo.naturalWidth > 0) {
    context.drawImage(photo, rect.x, rect.y, rect.width, rect.height);
  } else {
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
  }
}

// What a slice can briefly turn into: checks, stripes, dots or hatching.
function paintPattern(
  context: CanvasRenderingContext2D,
  rect: Rect,
  pattern: number,
  seed: number,
) {
  const cell = PATTERN_CELL;

  for (let row = 0; row * cell < rect.height; row++) {
    for (let column = 0; column * cell < rect.width; column++) {
      const x = rect.x + column * cell;
      const y = rect.y + row * cell;

      if (pattern === 0 && (column + row) % 2 === 0) {
        context.fillRect(x, y, cell, cell);
      } else if (pattern === 1 && column % 2 === 0) {
        context.fillRect(x, y, cell * 0.6, cell);
      } else if (pattern === 2 && getNoise(seed + column, row) > 0.28) {
        context.beginPath();
        context.arc(x + cell / 2, y + cell / 2, cell * 0.36, 0, Math.PI * 2);
        context.fill();
      } else if (pattern === 3) {
        context.beginPath();
        context.moveTo(x, y + cell);
        context.lineTo(x + cell, y);
        context.lineTo(x + cell, y + 3);
        context.lineTo(x + 3, y + cell);
        context.fill();
      }
    }
  }
}

// Cuts the shape into horizontal slices that jump sideways, some turning into a pattern,
// less and less until it is whole.
function paintGlitch(
  context: CanvasRenderingContext2D,
  rect: Rect,
  photo: HTMLImageElement | null,
  progress: number,
  seed: number,
  {steps, patterns}: GlitchSettings,
) {
  const step = Math.floor(steps * progress);
  const force = 1 - step / steps;
  const sliceCount = 3 + Math.floor(3 * getNoise(seed, step + 40));
  const innerCuts = Array.from({length: sliceCount - 1}, (_, index) =>
    getNoise(seed + index, step),
  );
  const cuts = [0, ...innerCuts.sort((first, second) => first - second), 1];

  for (let index = 0; index < cuts.length - 1; index++) {
    const isShifted = getNoise(seed + 11 * index, step + 7) < 0.7;
    const shift = isShifted
      ? (getNoise(seed + 5 * index, step + 3) - 0.5) *
        Math.min(rect.width, 220) *
        0.55 *
        SLICE_JUMP *
        force
      : 0;
    const slice = {
      x: rect.x + shift,
      y: rect.y + cuts[index] * rect.height,
      width: rect.width,
      height: (cuts[index + 1] - cuts[index]) * rect.height,
    };

    context.save();
    context.beginPath();
    context.rect(slice.x, slice.y, slice.width, slice.height);
    context.clip();

    if (getNoise(seed + 13 * index, step + 11) >= (patterns / 100) * force) {
      paintShape(context, {...rect, x: slice.x}, photo);
    } else {
      const pattern = Math.floor(getNoise(seed + 17 * index, step + 13) * 4);

      paintPattern(context, slice, pattern, seed + index);
    }

    context.restore();
  }
}

export function drawArt(
  context: CanvasRenderingContext2D,
  shapes: Shape[],
  art: Size,
  seconds: number,
  settings: GlitchSettings,
) {
  context.clearRect(0, 0, art.width, art.height);

  for (const shape of shapes) {
    const elapsed = seconds - shape.delay;

    if (elapsed < 0) {
      continue;
    }

    const period = LOOP_SECONDS / shape.turnsPerLoop;
    const turnsSoFar = Math.floor(elapsed / period);
    const age = elapsed - turnsSoFar * period;
    // Counting within the loop is what makes it repeat.
    const turn = turnsSoFar % shape.turnsPerLoop;

    const rect = getShapeRect(shape, turn, art);

    const photo =
      shape.kind === "photo" && settings.showPhotos
        ? shape.sequence[turn % shape.sequence.length]
        : null;

    if (age < settings.glitchSeconds) {
      const seed = shape.seed * 53 + turn * 7;

      const progress = age / settings.glitchSeconds;

      paintGlitch(context, rect, photo, progress, seed, settings);
    } else {
      paintShape(context, rect, photo);
    }
  }
}
