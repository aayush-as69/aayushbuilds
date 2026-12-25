import { chain, clamp, cross, dot, move, point, scale, subtract, turnY, unit } from "../math.js";
import { ICE, SNOW } from "../mesh.js";
import { cardAt, COUNT, footAt, FRONT, TALL, WIDE } from "../objects/cards.js";
import { camera, furniture, setting } from "../scene.js";

const THICK = 4; // how much thicker a card of ice is
export const FACE = 0.172; // how far its picture is from the card's middle

// The glass: an egg that ends at the table. `room` is how far it may reach to each side, and a narrow one is lower too.
export const BASE = 0.05;
export const WIDEST = 8.8;
export function glassFor(room) {
  const wide = clamp(room, 4.6, WIDEST), tall = clamp(3 + 0.352 * wide, 4.9, 6.1);
  return { middle: [0, tall * 0.55, 0], half: [wide, tall, 10.7] };
}
// How far the glass reaches where it meets the table.
function footprint({ middle, half }) {
  const share = Math.sqrt(1 - ((middle[1] - BASE) / half[1]) ** 2);
  return [half[0] * share, half[2] * share];
}

// Rounded lumps that look the same every time.
const lumps = (at, seed) => [[1, 0.5], [2.17, 0.29], [4.63, 0.21]].reduce((sum, [often, share], i) => sum + share * Math.sin(at * often + seed * (i + 1.7)), 0);

// A soft surface from a function that says where each point of it is. `u` and `v` both run from 0 to 1.
function sheet(mesh, across, along, place) {
  const step = 1e-3;
  const rows = Array.from({ length: along + 1 }, (_, j) => Array.from({ length: across + 1 }, (_, i) => {
    const u = i / across, v = j / along, at = place(u, v);
    const right = subtract(place(u + step, v), place(u - step, v)), up = subtract(place(u, v + step), place(u, v - step));
    return mesh.vertex(at, unit(cross(right, up)), v, u * 20);
  }));
  for (let j = 0; j < along; j += 1) for (let i = 0; i < across; i += 1) mesh.quad(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
}

// Snow along the top of a card. It hangs over the edge here and there, and thins out towards the corners.
function buildCap(mesh) {
  mesh.use(SNOW);
  const round = 0.2, straight = WIDE / 2 - round;
  sheet(mesh, 44, 10, (u, v) => {
    const x = (u - 0.5) * (WIDE - 0.05), past = Math.max(0, Math.abs(x) - straight), s = Math.min(1, Math.max(-1, 1 - 2 * v));
    const top = TALL - (past ? round - Math.sqrt(Math.max(0, round * round - past * past)) : 0);
    const ends = Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 9));
    const high = (0.15 + 0.075 * lumps(x * 1.9, 1.3)) * ends, hang = (0.045 + 0.075 * Math.max(0, lumps(x * 3.1, 4.1))) * ends;
    const deep = 0.185 + 0.03 * lumps(x * 2.6, 2.2) * ends;
    return [x, top - 0.03 + high * Math.sqrt(1 - s * s) ** 0.9 - hang * Math.abs(s) ** 5, s * deep];
  });
}

// Snow blown up against the inside of the rim.
function buildDrift(mesh) {
  mesh.use(SNOW);
  sheet(mesh, 220, 8, (u, v) => {
    const angle = u * Math.PI * 2, wave = lumps(9 * angle, 0.8) * 0.5 + lumps(4 * angle, 2.9) * 0.5;
    const high = Math.max(0, 0.13 + 0.26 * wave), wide = 0.35 + 0.95 * Math.max(0, 0.5 + 0.6 * wave);
    const r = 9.32 - wide * (1 - v), y = -0.012 + high * Math.sin(Math.PI * Math.min(1, v * 0.62 + 0.02)) ** 1.4;
    return [Math.sin(angle) * r, y, Math.cos(angle) * r];
  });
}

// Icicles under the gear.
function buildIcicles(mesh) {
  mesh.use(ICE);
  for (let i = 0; i < 120; i += 1) {
    const chance = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, other = Math.abs(Math.sin(i * 78.233) * 12543.13) % 1;
    const angle = ((i + chance * 0.8) / 120) * Math.PI * 2, long = 0.18 + 1.05 * other * other, wide = 0.045 + 0.055 * other;
    mesh.at([move(Math.sin(angle) * 9.4, -1.53, Math.cos(angle) * 9.4)], () => mesh.lathe([[0.004, -long], [wide * 0.5, -long * 0.42], [wide, 0]], { sides: 6 }));
  }
}

export const pieces = { cap: buildCap, drift: buildDrift, icicles: buildIcicles };

// The table in winter. `snow` says how much of it lies on the table and on each card, from 0 to 1.
export function compose(groups, { turn, forward, lift, signature, snow, glass, ...rest }) {
  const table = turnY(-turn), [top, foot, crank] = furniture(groups, { turn, signature });
  const { stand, edge, front, back } = groups.card, metal = (amount, own) => [0, amount, own];
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const under = footAt(table, i, forward[i]), model = cardAt(under, forward[i], lift[i]), slab = chain(model, scale(1, 1, THICK));
    const high = snow.cards[i];
    return [
      { ...stand, model: chain(under, scale(1, 1, 1.5)), season: metal(high * 0.95, i + 1) },
      { ...edge, model: slab, season: [2, 0, i] },
      { ...front, model: slab, season: [1, 0, i], casts: false },
      { ...back, model: slab, season: [1, 0, i + 20], casts: false },
      ...(high > 0.03 ? [{ ...groups.cap, model: chain(model, move(0, TALL, 0), scale(1, high, 0.7 + 0.3 * high), move(0, -TALL, 0)), season: metal(1, i) }] : []),
    ];
  }).flat();
  return {
    solid: [
      { ...top, season: metal(snow.table, 0) }, { ...foot, season: metal(snow.table * 0.9, 3) }, { ...crank, season: metal(snow.table, 5) },
      { ...groups.drift, model: chain(table, scale(1, Math.max(0.02, snow.table), 1)), season: metal(1, 0), casts: false },
      { ...groups.icicles, model: table, season: metal(0, 0), casts: false },
      ...cards,
    ],
    uGlobe: footprint(glass),
    ...setting(rest),
  };
}

// The cards that show their faces, with how much moonlight falls on each.
export function faces({ turn, forward, lift, eye, key }) {
  const table = turnY(-turn);
  return Array.from({ length: COUNT }, (_, i) => {
    const model = cardAt(footAt(table, i, forward[i]), forward[i], lift[i]);
    const normal = [model[8], model[9], model[10]], towards = dot(subtract(eye, point(model, [0, TALL / 2, 0])), normal);
    return { index: i, model, towards, lit: Math.max(0, dot(normal, key)) };
  }).filter(({ towards }) => towards > 0.2);
}

// Which way the reader's right, up and back are.
export function facing(options) {
  const { eye, zoom, view } = camera(options);
  const back = unit(subtract(eye, FRONT)), right = unit(cross([0, 1, 0], back));
  return { eye, zoom, view, right, up: cross(back, right), back };
}

// Where a point of the picture is on a card, from its top left corner to 1 at the other side, or null.
export function onCard(options, model, [x, y]) {
  const { eye, zoom, right, up, back } = facing(options), { card } = options;
  const ray = [0, 1, 2].map((i) => (right[i] * (x - card.x) + up[i] * (card.y - y)) / zoom - back[i]);
  const from = subtract(eye, [model[12], model[13], model[14]]);
  const inside = (v) => [0, 4, 8].map((k) => dot(v, [model[k], model[k + 1], model[k + 2]]));
  const o = inside(from), d = inside(ray);
  if (Math.abs(d[2]) < 1e-6) return null;
  const [px, py] = o.map((side, i) => side + (d[i] * (FACE - o[2])) / d[2]);
  const spot = [px / WIDE + 0.5, 1 - py / TALL];
  return spot.every((side) => side > -0.08 && side < 1.08) ? spot : null;
}

