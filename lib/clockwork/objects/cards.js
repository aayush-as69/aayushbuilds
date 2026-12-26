import { chain, move, turnX, turnY } from "../math.js";
import { BRASS, PICTURE, rounded, STEEL } from "../mesh.js";

export const COUNT = 12;
export const STEP = (Math.PI * 2) / COUNT;
export const WIDE = 3.3, TALL = 4.62;
const RING = 6.75, REACH = 1.5, THICK = 0.07, LIFT = 0.16;
// The middle of the front card.
export const FRONT = [0, LIFT + TALL / 2, RING + REACH];

// One card, standing on y = 0: a gilt edge with room for a picture on each side, and the brass foot that
// carries it along its slot in the table.
export function build(mesh) {
  const stand = mesh.group(() => {
    mesh.at([move(0, 0.08, 0)], () => mesh.use(BRASS).box(1.9, 0.16, 0.6, 0.045));
    for (const side of [-1, 1]) mesh.at([move(0, 0.23, side * 0.11)], () => mesh.use(BRASS).box(1.3, 0.2, 0.08, 0.025));
    for (const x of [-0.8, 0.8]) mesh.at([move(x, 0.16, 0)], () => mesh.use(STEEL).lathe([[0.12, 0], [0.12, 0.05], [0.07, 0.10], [0, 0.11]], { sides: 12 }));
  });
  const outline = rounded(WIDE, TALL, 0.2, 6).map(([x, y]) => [x, y + TALL / 2]);
  const edge = mesh.group(() => mesh.use(BRASS).sheet(outline, null, -THICK / 2, THICK / 2, { bevel: 0.022, hatch: () => [0, 0] }));
  const [front, back] = [1, -1].map((side) => mesh.group(() => {
    mesh.use(PICTURE);
    const z = side * (THICK / 2 + 0.004);
    const inset = rounded(WIDE - 0.05, TALL - 0.05, 0.18, 6).map(([x, y]) => [x, y + TALL / 2]);
    const spot = ([x, y]) => mesh.vertex([x, y, z], [0, 0, side], y, x, 0.5 + (side * x) / WIDE, 1 - y / TALL);
    const middle = spot([0, TALL / 2]);
    const corners = inset.map(spot);
    corners.forEach((corner, i) => mesh.triangles.push(middle, corner, corners[(i + 1) % corners.length]));
  }));
  return { stand, edge, front, back };
}

// Where one card's foot is. `out` is how far it has stepped towards the reader, from 0 to 1.
export const footAt = (table, index, out) => chain(table, turnY(index * STEP), move(0, 0, RING + out * REACH));

// Where the card itself is: `lift` above its foot, leaning back a little once it is in front.
export const cardAt = (foot, out, lift) => chain(foot, move(0, LIFT + lift, 0), turnX(-0.045 * out));

export function pose({ stand, edge, front, back }, table, { forward, lift, faces, reverse }) {
  return Array.from({ length: COUNT }, (_, i) => {
    const foot = footAt(table, i, forward[i]);
    const model = cardAt(foot, forward[i], lift[i]);
    return [
      { ...stand, model: foot, who: i }, { ...edge, model, who: i },
      { ...front, model, picture: faces[i], cardSide: 1, who: i, casts: false },
      { ...back, model, picture: reverse, cardSide: -1, who: i, casts: false },
    ];
  }).flat();
}
