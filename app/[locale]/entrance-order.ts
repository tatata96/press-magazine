// A photo's turn to appear: the leftmost first, then the rightmost, and so on inwards.
export function getEntranceOrder(index: number, count: number): number {
  const isLeftHalf = index < Math.ceil(count / 2);

  return isLeftHalf ? index * 2 : (count - 1 - index) * 2 + 1;
}
