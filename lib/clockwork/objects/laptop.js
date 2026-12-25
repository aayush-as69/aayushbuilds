import { chain, lookAt, move, multiply, perspective, point, turnX, turnY } from "../math.js";
import { BRASS, circle, PICTURE, rounded, SCREEN, STEEL } from "../mesh.js";

// A brass laptop for the project pictures, with the owner's mark on its lid. It stands on y = 0 with its keys
// towards the reader.
const WIDE = 4.6, DEEP = 3.0, THICK = 0.17, CORNER = 0.17;
const LID = 3.02, GLASS = [4.32, 2.7];
const MARK = 0.92;
const CORNERS = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => [(x * GLASS[0]) / 2, LID / 2 + 0.04 + (y * GLASS[1]) / 2]);
const flat = [turnX(-Math.PI / 2)];
const polished = () => [0, 0];

export function build(mesh) {
  const base = mesh.group(() => {
    mesh.at([move(0, 0.05, 0), ...flat], () => mesh.use(BRASS).sheet(rounded(WIDE, DEEP, CORNER, 8), null, 0, THICK, { bevel: 0.035, hatch: polished }));
    // The well the keys sit in, then five rows of keys.
    const top = 0.05 + THICK;
    mesh.at([move(0, top, -0.46), ...flat], () => mesh.use(STEEL).sheet(rounded(4.1, 1.58, 0.07, 4), null, -0.01, 0.006, { bevel: 0.004, hatch: polished }));
    const rows = [
      Array(14).fill(1), [1.4, ...Array(12).fill(1), 1], [1.7, ...Array(11).fill(1), 1.7], [2.2, ...Array(10).fill(1), 2.2],
      [1, 1, 1.2, 5.4, 1.2, 1, 1, 1, 1],
    ];
    mesh.use(BRASS);
    rows.forEach((keys, row) => {
      const gap = 0.045, unit = (4.0 - gap * (keys.length - 1)) / keys.reduce((sum, key) => sum + key, 0);
      let x = -2.0;
      for (const key of keys) {
        mesh.at([move(x + (key * unit) / 2, top + 0.03, -1.08 + row * 0.305)], () => mesh.box(key * unit, 0.05, 0.25, 0.012));
        x += key * unit + gap;
      }
    });
    mesh.at([move(0, top, 0.93), ...flat], () => mesh.use(BRASS).sheet(rounded(1.7, 0.88, 0.06, 4), null, -0.01, 0.012, { bevel: 0.008, hatch: polished }));
    // A notch to lift the lid by.
    mesh.at([move(0, top - 0.02, DEEP / 2 - 0.02)], () => mesh.use(STEEL).box(0.66, 0.05, 0.06, 0.01));
  });

  // The lid stands up from its hinge at y = 0.
  const lid = mesh.group(() => {
    const y = LID / 2 + 0.05;
    const place = (list) => list.map(([a, b]) => [a, b + y]);
    mesh.use(BRASS).sheet(place(rounded(WIDE, LID, CORNER, 8)), null, -0.10, 0, { bevel: 0.03, hatch: polished });
    mesh.use(STEEL).sheet(place(rounded(WIDE - 0.09, LID - 0.09, CORNER - 0.03, 8)), null, -0.01, 0.012, { bevel: 0.006, hatch: polished });
    mesh.at([move(0, LID + 0.05 - 0.10, 0.013)], () => mesh.use(BRASS).sheet(circle(0.022, 12), null, 0, 0.004, { bevel: 0.002, hatch: polished }));
    for (const side of [-1.5, 1.5]) mesh.at([move(side, 0.02, -0.05)], () => mesh.use(STEEL).box(0.7, 0.13, 0.13, 0.05));
  });
  const screen = mesh.group(() => {
    mesh.use(SCREEN).quad(...CORNERS.map(([x, y], i) => mesh.vertex([x, y, 0.016], [0, 0, 1], 0, 0, i % 3 ? 1 : 0, i > 1 ? 1 : 0)));
  });
  // The mark is the right way up for someone looking down at the closed laptop.
  const mark = mesh.group(() => {
    const y = LID / 2 + 0.05, spot = ([a, b]) => mesh.vertex([a, y + b, -0.104], [0, 0, -1], 0, 0, 0.5 + a / (2 * MARK), 0.5 + b / (2 * MARK));
    mesh.use(PICTURE);
    const middle = spot([0, 0]), edge = circle(MARK, 64).map(spot);
    edge.forEach((corner, i) => mesh.triangles.push(middle, edge[(i + 1) % edge.length], corner));
  });
  return { base, lid, screen, mark };
}

const stand = turnY;
const raised = (turn, open) => chain(stand(turn), move(0, 0.05 + THICK, -DEEP / 2 + 0.09), turnX(open));

export function pose({ base, lid, screen, mark }, { turn, open, picture, sign }) {
  const model = raised(turn, open);
  return [
    { ...base, model: stand(turn) }, { ...lid, model },
    { ...screen, model, picture, casts: false }, { ...mark, model, picture: sign, casts: false },
  ];
}

// How the finished pictures are taken: the laptop, turned a little to one side, seen from just above.
export const SHOWN = { turn: -0.36, open: -0.22, pitch: 0.18, zoom: 0.715, at: [0.488, 0.515], target: 1.45 };
// The laptop shut, seen from high up so that the mark on its lid shows.
export const SHUT = { turn: -0.72, open: Math.PI / 2 - 0.02, pitch: 0.92, zoom: 0.60, at: [0.5, 0.52], target: 0.25 };

export const NEAR = 6, FAR = 50, DISTANCE = 17;
export function camera({ pitch, zoom, at, target }, { width, height }) {
  const eye = [0, target + Math.sin(pitch) * DISTANCE, Math.cos(pitch) * DISTANCE];
  const scale = (width * zoom * DISTANCE) / 5.1;
  const lens = perspective({ zoom: scale, near: NEAR, far: FAR, width, height, at: [width * at[0], height * at[1]] });
  return { eye, scale, view: multiply(lens, lookAt(eye, [0, target, 0])) };
}

// Where the corners of the screen land in a finished picture, as shares of its width and height.
export function screenCorners(size) {
  const { view } = camera(SHOWN, size), model = raised(SHOWN.turn, SHOWN.open);
  return CORNERS.map(([x, y]) => {
    const p = point(model, [x, y, 0.016]);
    const w = view[3] * p[0] + view[7] * p[1] + view[11] * p[2] + view[15];
    const [a, b] = point(view, p);
    return [(a / w) * 0.5 + 0.5, 0.5 - (b / w) * 0.5];
  });
}
