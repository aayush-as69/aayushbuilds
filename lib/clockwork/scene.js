import { box, cross, identity, lookAt, multiply, perspective, point, subtract, turnY, unit } from "./math.js";
import { Mesh } from "./mesh.js";
import * as cards from "./objects/cards.js";
import * as table from "./objects/table.js";

export const NEAR = 6, FAR = 70;
const LAMP = unit([-0.50, 0.70, 0.62]);
const FILL = unit([0.78, 0.18, 0.60]);

// Builds one piece at a time with a pause after each, so the page can still answer to scrolling and taps.
export async function buildScene(more = {}) {
  const mesh = new Mesh();
  const groups = {};
  const pieces = { top: table.buildTop, foot: table.buildFoot, crank: table.buildCrank, ...more };
  for (const [name, build] of Object.entries(pieces)) {
    groups[name] = mesh.group(() => build(mesh));
    await new Promise((resolve) => { setTimeout(resolve); });
  }
  groups.card = cards.build(mesh);
  return { mesh, groups };
}

// The reader always looks at the middle of the front card, which fills the place given for it in `card`:
// its middle and its width. `lean` is how far they lean to the side and up, from -1 to 1.
const DISTANCE = 20.5;
export function camera({ width, height, card, lean = [0, 0] }) {
  const pitch = 0.205 + lean[1] * 0.07, yaw = lean[0] * 0.16;
  const eye = [
    cards.FRONT[0] + Math.sin(yaw) * Math.cos(pitch) * DISTANCE,
    cards.FRONT[1] + Math.sin(pitch) * DISTANCE,
    cards.FRONT[2] + Math.cos(yaw) * Math.cos(pitch) * DISTANCE,
  ];
  const zoom = (card.width * DISTANCE) / cards.WIDE;
  return { zoom, eye, pitch, yaw, view: multiply(perspective({ zoom, near: NEAR, far: FAR, width, height, at: [card.x, card.y] }), lookAt(eye, cards.FRONT)) };
}

const lampView = multiply(box(15, 1, 60), lookAt([LAMP[0] * 30, LAMP[1] * 30, LAMP[2] * 30], [0, 1, 0]));

// The table without its cards.
export const furniture = (groups, { turn, signature }) => [
  { ...groups.top, model: turnY(-turn), picture: signature },
  { ...groups.foot, model: identity() },
  { ...groups.crank, model: table.crankAt(turn) },
];

// Where the reader and the lamp are, and how finely to draw.
export function setting({ lean, card, fade, width, height, pixels, ground }) {
  const { zoom, eye, view } = camera({ width, height, card, lean });
  return {
    view, eye, lamp: lampView, key: LAMP, fill: FILL,
    spacing: 2.5 * pixels,
    lens: [NEAR, FAR, 1 / (zoom * pixels), pixels],
    glow: [card.x / width, 1 - (card.y - card.width * 0.35) / height],
    ground, fade,
  };
}

// Everything the renderer needs for one picture. `parts` and `values` are what a look adds: more pieces, and numbers for
// its colours.
export function compose(groups, { turn, forward, lift, faces, reverse, signature, parts = [], values = {}, ...rest }) {
  const posed = cards.pose(groups.card, turnY(-turn), { forward, lift, faces, reverse });
  return { ...values, solid: [...furniture(groups, { turn, signature }), ...posed, ...parts], ...setting(rest) };
}

// Where a point of the room is on the picture, how many pixels one unit is there, and how far away it is.
export function sight(options) {
  const { width, height } = options, { view, zoom } = camera(options);
  return (place) => {
    const [x, y, z] = place, far = view[3] * x + view[7] * y + view[11] * z + view[15], [a, b] = point(view, place);
    return { x: ((a / far) * 0.5 + 0.5) * width, y: (0.5 - (b / far) * 0.5) * height, scale: zoom / far, far };
  };
}

// The outline of every card on the picture, and how far away it is.
export function outlines(options) {
  const { turn, front, lift } = options, at = sight(options), table = turnY(-turn);
  return Array.from({ length: cards.COUNT }, (_, index) => {
    const foot = cards.footAt(table, index, index === front ? 1 : 0);
    const corners = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([side, up]) => at(point(foot, [(side * cards.WIDE) / 2, up * cards.TALL + 0.16 + (lift?.[index] ?? 0), 0])));
    return { index, corners, far: corners.reduce((sum, corner) => sum + corner.far, 0) / 4 };
  });
}

// Is a place on the picture inside a card's outline?
export function within({ corners }, x, y) {
  const sides = corners.map((a, k) => { const b = corners[(k + 1) % 4]; return Math.sign((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x)); });
  return Math.abs(sides.reduce((sum, side) => sum + side, 0)) === 4;
}

// Which card is under a point on the picture, or null.
export function pick(options, [x, y]) {
  const [nearest] = outlines(options).filter((card) => within(card, x, y)).sort((a, b) => a.far - b.far);
  return nearest?.index ?? null;
}

// Where a point of the picture is on the top of the table, as [x, z] in the room, or null beside it.
export function onTop(options, [x, y]) {
  const { eye, zoom } = camera(options), { card } = options;
  const back = unit(subtract(eye, cards.FRONT)), right = unit(cross([0, 1, 0], back)), up = cross(back, right);
  const ray = [0, 1, 2].map((i) => (right[i] * (x - card.x) + up[i] * (card.y - y)) / zoom - back[i]);
  if (ray[1] >= 0) return null;
  const [px, , pz] = [0, 1, 2].map((i) => eye[i] - (ray[i] * eye[1]) / ray[1]);
  return Math.hypot(px, pz) < 9.3 ? [px, pz] : null;
}
