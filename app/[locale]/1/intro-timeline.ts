// When each part of the map appears on first load, in seconds. The phrases come first, then
// the home city, then lines reach outward from it and everything lands on them: as threads
// that spring tight, drawn at one steady speed, or piece by piece with no motion.
import type {MapNode} from "./map-nodes";

export type Layout = "wide" | "tall";

export type LineStyle = "thread" | "draw" | "appear";

export type Sequence = {
  arrivals: Record<string, number>;
  lines: {from: string; to: string; start: number; duration: number}[];
  length: number;
};

type Point = {x: number; y: number};

// A typical map size in pixels for each layout, so distances along the lines are alike in
// both directions. Timing must not depend on the real screen: the server works it out too.
export const NOMINAL_SIZES: Record<Layout, {width: number; height: number}> = {
  wide: {width: 1440, height: 836},
  tall: {width: 375, height: 688},
};

const PHRASE_START = 0.05;
const PHRASE_GAP = 0.2;

export const HOME_ARRIVAL = 1.05;
// The home city beats once before the first lines reach their ends.
const SPREAD_START = HOME_ARRIVAL + 0.3;
// How long after that the farthest node is reached.
const SPREAD_LENGTH = {thread: 0.6, draw: 1.6};
// The pause between one node and the next when pieces simply appear.
const APPEAR_BEAT = 0.075;

export const THREAD_SETTLE_TIME = 1.3;
// Time left after the last line for the last node's contents to appear.
const CONTENT_TAIL = 0.2;

export function getPhraseDelay(index: number): number {
  return PHRASE_START + index * PHRASE_GAP;
}

// The distance in nominal pixels between two places given in percent of the map.
export function getLength(from: Point, to: Point, layout: Layout): number {
  const {width, height} = NOMINAL_SIZES[layout];

  return Math.hypot(
    ((to.x - from.x) / 100) * width,
    ((to.y - from.y) / 100) * height,
  );
}

// The shortest distance from the home city to each node, travelling along the lines.
function getDistances(
  nodes: MapNode[],
  lines: [string, string][],
  layout: Layout,
): Map<string, number> {
  const positions = new Map(
    nodes.flatMap((node) => {
      const position = node[layout];

      return position ? [[node.id, position] as const] : [];
    }),
  );
  const home = nodes.find((node) => node.kind === "city" && node.isHome);
  const distances = new Map<string, number>(home ? [[home.id, 0]] : []);
  const waiting = new Set(positions.keys());

  while (waiting.size > 0) {
    const [nearest] = [...waiting].sort(
      (a, b) =>
        (distances.get(a) ?? Infinity) - (distances.get(b) ?? Infinity),
    );

    waiting.delete(nearest);

    for (const [a, b] of lines) {
      const other = a === nearest ? b : b === nearest ? a : null;
      const from = positions.get(nearest);
      const to = other ? positions.get(other) : undefined;
      const travelled = distances.get(nearest);

      if (!other || !from || !to || travelled === undefined) {
        continue;
      }

      const distance = travelled + getLength(from, to, layout);

      if (distance < (distances.get(other) ?? Infinity)) {
        distances.set(other, distance);
      }
    }
  }

  return distances;
}

// When each node shown in a layout appears.
export function getArrivals(
  nodes: MapNode[],
  lines: [string, string][],
  layout: Layout,
  style: LineStyle = "thread",
): Record<string, number> {
  const distances = getDistances(nodes, lines, layout);
  const farthest = Math.max(...distances.values(), 1);
  const isHome = (node: MapNode) => node.kind === "city" && node.isHome;
  // A node no line reaches arrives with the farthest.
  const getDistance = (node: MapNode) => distances.get(node.id) ?? farthest;
  const shown = nodes.filter((node) => node[layout]);
  const nearestFirst = shown
    .filter((node) => !isHome(node))
    .sort((a, b) => getDistance(a) - getDistance(b));

  return Object.fromEntries(
    shown.map((node) => {
      if (isHome(node)) {
        return [node.id, HOME_ARRIVAL];
      }

      const wait =
        style === "appear"
          ? nearestFirst.indexOf(node) * APPEAR_BEAT
          : (getDistance(node) / farthest) * SPREAD_LENGTH[style];

      return [node.id, SPREAD_START + wait];
    }),
  );
}

// The whole sequence for one layout: when nodes arrive, how each line comes in (from the
// end nearer to the home city) and how long it all lasts.
export function getSequence(
  nodes: MapNode[],
  lines: [string, string][],
  layout: Layout,
  style: LineStyle,
): Sequence {
  const arrivals = getArrivals(nodes, lines, layout, style);
  const farthest = Math.max(...getDistances(nodes, lines, layout).values(), 1);
  const speed = farthest / SPREAD_LENGTH.draw;
  const positions = new Map(nodes.map((node) => [node.id, node[layout]]));
  const schedule = lines.flatMap(([a, b]) => {
    const [from, to] = arrivals[a] <= arrivals[b] ? [a, b] : [b, a];
    const start = positions.get(from);
    const end = positions.get(to);

    if (!start || !end) {
      return [];
    }

    // A drawn line sets off from its first end. The others appear whole once both ends
    // have, and only a thread then takes time to settle.
    if (style === "draw") {
      return [
        {
          from,
          to,
          start: Math.max(arrivals[from], SPREAD_START),
          duration: getLength(start, end, layout) / speed,
        },
      ];
    }

    const duration = style === "thread" ? THREAD_SETTLE_TIME : 0;

    return [{from, to, start: arrivals[to], duration}];
  });
  const tail = style === "thread" ? 0 : CONTENT_TAIL;
  const length =
    Math.max(
      ...Object.values(arrivals),
      ...schedule.map((line) => line.start + line.duration),
    ) + tail;

  return {arrivals, lines: schedule, length};
}

// How far the middle of a thread hangs: it appears slack, springs past straight and
// settles.
export function getThreadSag(sinceArrival: number, slack: number): number {
  if (sinceArrival >= THREAD_SETTLE_TIME) {
    return 0;
  }

  return slack * Math.exp(-4.2 * sinceArrival) * Math.cos(13 * sinceArrival);
}
