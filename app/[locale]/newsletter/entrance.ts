import {getEntranceOrder} from "../entrance-order";

// The columns of the art's shapes: seven blocks, then the left and right photos.
export const BLOCK_COLUMNS = [0, 9, 3, 4, 5, 6, 0];
const SHAPE_COLUMNS = [...BLOCK_COLUMNS, 1, 7];

// How the first version's shapes arrive: popping in one by one, stretching in all at once,
// or already there.
export type Entrance = "pop" | "slide" | "none";

// A shape's turn to appear, as on the home page: from both edges inwards.
export function getShapeOrder(shape: number): number {
  const column = SHAPE_COLUMNS[shape];
  // Its place from the left; shapes sharing a column keep their listed order.
  const place = SHAPE_COLUMNS.filter(
    (other, index) => other < column || (other === column && index < shape),
  ).length;

  return getEntranceOrder(place, SHAPE_COLUMNS.length);
}
