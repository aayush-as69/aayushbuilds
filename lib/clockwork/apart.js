import { box, chain, clamp, identity, lookAt, move, multiply, perspective, point, scale, turnY, unit } from "./math.js";
import { BRASS, ENAMEL, Mesh, STEEL } from "./mesh.js";
import * as cards from "./objects/cards.js";
import * as table from "./objects/table.js";

// The card table taken to pieces, for the page about how it works. Everything here is worked out without drawing it, so
// the page can also ask where the pieces are.

// How far up or down each piece goes, and how long it waits for the ones outside it to get out of its way.
const PIECES = { cards: [8.3, 0], dial: [2.4, 0.16], band: [-1.3, 0.4], gear: [-4.9, 0.24], foot: [-9.3, 0.08] };
const smooth = (t) => t * t * (3 - 2 * t);
export const offsets = (apart) => Object.fromEntries(Object.entries(PIECES).map(([name, [up, wait]]) => [name, up * smooth(clamp((apart - wait) / 0.6))]));

// How much of the room the picture shows, and where the middle of the table is in it.
export const ROOM = { wide: 24.6, tall: 33.6, at: [0.455, 0.462] };
const DISTANCE = 62, NEAR = 36, FAR = 90, PITCH = 0.44;
const LAMP = unit([-0.50, 0.70, 0.62]), FILL = unit([0.78, 0.18, 0.60]);
const lampView = multiply(box(21, 1, 84), lookAt(LAMP.map((side) => side * 42), [0, 0, 0]));

// Nobody can see into the table on the homepage, so its insides are only made here: the back of the band, the gear's
// spokes, the lid of the drum, and the axle that everything turns on.
const inside = {
  wall(mesh) {
    mesh.use(ENAMEL).lathe([[9.42, -0.08], [9.42, -0.86]], { sides: 144 });
    mesh.use(BRASS).lathe([[9.5, -0.08], [9.42, -0.08]], { sides: 144 });
  },
  spokes(mesh) {
    for (let i = 0; i < 6; i += 1) mesh.at([turnY((i * Math.PI) / 3), move(4.95, -1.06, 0)], () => mesh.use(BRASS).box(8, 0.26, 0.62, 0.05));
    mesh.use(BRASS).lathe([[1.5, -1.3], [1.5, -0.86], [1.36, -0.74], [0.62, -0.74]], { sides: 40, upright: true });
  },
  drum(mesh) {
    mesh.use(ENAMEL).lathe([[9.0, -4], [9.0, -1.5]], { sides: 144 });
    mesh.use(BRASS).lathe([[9.0, -4.5], [9.5, -4.44], [9.56, -4.24], [9.36, -4.08], [9.0, -4]], { sides: 144, upright: true });
    mesh.use(BRASS).lathe([[9.06, -1.62], [9.1, -1.5], [9.02, -1.4], [8.5, -1.4]], { sides: 144, upright: true });
    mesh.use(ENAMEL).lathe([[8.5, -1.44], [1.7, -1.44]], { sides: 96 });
    mesh.use(BRASS).lathe([[1.7, -1.44], [1.6, -1.2], [0.7, -1.08], [0.5, -1.08]], { sides: 40, upright: true });
    table.buildPost(mesh);
  },
  axle(mesh) { mesh.use(STEEL).lathe([[0.42, 0], [0.42, 1]], { sides: 32, upright: true }); },
};

export function buildPieces() {
  const mesh = new Mesh(), groups = {};
  const pieces = { dial: table.buildDial, band: table.buildBand, gear: table.buildGear, crank: table.buildCrank, ...inside };
  for (const [name, build] of Object.entries(pieces)) groups[name] = mesh.group(() => build(mesh));
  groups.card = cards.build(mesh);
  return { mesh, groups };
}

const view = ({ width, height, shift: [right, down] = [0, 0] }) => {
  const zoom = (width / ROOM.wide) * DISTANCE, eye = [0, Math.sin(PITCH) * DISTANCE, Math.cos(PITCH) * DISTANCE];
  const at = [ROOM.at[0] * width + right, ROOM.at[1] * height + down];
  return { zoom, eye, view: multiply(perspective({ zoom, near: NEAR, far: FAR, width, height, at }), lookAt(eye, [0, 0, 0])) };
};

// Where a number can point at each piece: on its left edge, or on the crank's right.
const EDGES = { cards: ["cards", -7, 2.5], dial: ["dial", -9.66, 0], band: ["band", -9.5, -0.47], gear: ["gear", -10.32, -1.06], crank: ["gear", 11.9, 0.3, 6.6], foot: ["foot", -9.3, -2.8] };
// Those places on the picture, in hundredths of its width and height.
export function pins(apart) {
  const up = offsets(apart), { view: seen } = view({ width: ROOM.wide, height: ROOM.tall });
  return Object.fromEntries(Object.entries(EDGES).map(([name, [piece, x, y, z = 0]]) => {
    const place = [x, y + up[piece], z], far = seen[3] * place[0] + seen[7] * place[1] + seen[11] * place[2] + seen[15], [a, b] = point(seen, place);
    return [name, { x: 50 + (a / far) * 50, y: 50 - (b / far) * 50 }];
  }));
}

// How many triangles one picture has in it.
export const triangles = (solid) => solid.reduce((sum, { count }) => sum + count / 3, 0);

// Everything the renderer needs for one picture.
export function compose(groups, { width, height, pixels, shift, turn, apart, faces, reverse, signature, ground }) {
  const up = offsets(apart), spin = turnY(-turn), { zoom, eye, view: seen } = view({ width, height, shift });
  const at = (name, model = identity()) => multiply(move(0, up[name], 0), model);
  const front = turn / cards.STEP;
  const forward = Array.from({ length: cards.COUNT }, (_, i) => {
    const gap = Math.abs((((front - i + cards.COUNT / 2) % cards.COUNT) + cards.COUNT) % cards.COUNT - cards.COUNT / 2);
    return smooth(clamp(1 - gap * 1.15));
  });
  const low = up.foot - 1.2, high = up.dial - 0.06;
  return {
    solid: [
      { ...groups.dial, model: at("dial", spin) },
      { ...groups.band, model: at("band", spin), picture: signature }, { ...groups.wall, model: at("band", spin) },
      { ...groups.gear, model: at("gear", spin) }, { ...groups.spokes, model: at("gear", spin) }, { ...groups.crank, model: at("gear", table.crankAt(turn)) },
      { ...groups.drum, model: at("foot") }, { ...groups.axle, model: chain(move(0, low, 0), scale(1, high - low, 1), spin) },
      ...cards.pose(groups.card, at("cards", spin), { forward, lift: forward.map(() => 0), faces, reverse }),
    ],
    view: seen, eye, lamp: lampView, key: LAMP, fill: FILL,
    spacing: 2.5 * pixels, lens: [NEAR, FAR, 1 / (zoom * pixels), pixels],
    // No light behind it, so that nobody can see where the picture ends.
    glow: [-9, -9], ground, fade: [0.03, 0.03, 0.02, 0.02], reach: [DISTANCE - 11, DISTANCE + 9],
  };
}
