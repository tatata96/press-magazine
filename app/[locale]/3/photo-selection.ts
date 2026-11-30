// Picks or drops a photo. The order of picking is the order they are shown in, and one photo
// always stays.
export function togglePhoto(selected: string[], src: string): string[] {
  if (!selected.includes(src)) {
    return [...selected, src];
  }

  return selected.length > 1
    ? selected.filter((photo) => photo !== src)
    : selected;
}

// An image's turn to appear: the leftmost first, then the rightmost, and so on inwards.
export function getEntranceOrder(index: number, count: number): number {
  const isLeftHalf = index < Math.ceil(count / 2);

  return isLeftHalf ? index * 2 : (count - 1 - index) * 2 + 1;
}
