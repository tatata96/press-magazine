// The cross-section of one leaf, seen from the foot of the magazine. The spine is at the
// origin, x runs across the spread and z is height above the table. A page is 1 wide.

/** How far from the spine the page takes to rise and flatten. */
const GUTTER_LENGTH = 0.11;
const BEND = 1.15;

export type LeafShape = {
  /** 0 lies on the right, 1 lies on the left. */
  progress: number;
  /** 1 while turning forwards, -1 while turning back: the free edge trails behind. */
  direction: 1 | -1;
  /** How steeply the page leaves the spine; a thicker stack rises higher. */
  rightLift: number;
  leftLift: number;
};

export function getStackLift(leafCount: number, totalLeaves: number): number {
  return 0.14 + 0.42 * (leafCount / totalLeaves);
}

/** Writes `segments + 1` points along the leaf, with the page angle at each. */
export function traceLeaf(
  shape: LeafShape,
  segments: number,
  x: Float32Array,
  z: Float32Array,
  angle: Float32Array,
) {
  const {progress, direction, rightLift, leftLift} = shape;
  const lift = rightLift + (leftLift - rightLift) * progress;
  const turning = Math.sin(Math.PI * progress);
  const step = 1 / segments;

  x[0] = 0;
  z[0] = 0;

  for (let index = 0; index <= segments; index += 1) {
    const distance = index * step;
    const trailing = direction * turning * BEND * distance ** 1.5;
    const swept = Math.min(Math.PI, Math.max(0, Math.PI * progress - trailing));
    const gutter = lift * Math.exp(-distance / GUTTER_LENGTH) * (1 - 2 * progress);

    angle[index] = swept + gutter;

    if (index > 0) {
      const middle = (angle[index] + angle[index - 1]) / 2;

      x[index] = x[index - 1] + Math.cos(middle) * step;
      z[index] = z[index - 1] + Math.sin(middle) * step;
    }
  }
}
