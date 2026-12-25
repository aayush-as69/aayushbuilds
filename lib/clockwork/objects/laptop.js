import { chain, move, turnX, turnY } from "../math.js";
import { BRASS, circle, rounded, SCREEN, STEEL } from "../mesh.js";

// A brass laptop for the project pictures. It stands on y = 0 with its keys towards the reader.
const WIDE = 4.6, DEEP = 3.0, THICK = 0.17, CORNER = 0.17;
const LID = 3.02, GLASS = [4.32, 2.7];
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
    const [w, h] = GLASS, y = LID / 2 + 0.04, z = 0.016;
    const spot = (x, up, u, v) => mesh.vertex([x, y + up, z], [0, 0, 1], 0, 0, u, v);
    mesh.use(SCREEN).quad(spot(-w / 2, h / 2, 0, 0), spot(w / 2, h / 2, 1, 0), spot(w / 2, -h / 2, 1, 1), spot(-w / 2, -h / 2, 0, 1));
  });
  return { base, lid, screen };
}

export function pose({ base, lid, screen }, { turn, open, picture }) {
  const stand = turnY(turn);
  const raised = chain(stand, move(0, 0.05 + THICK, -DEEP / 2 + 0.09), turnX(open));
  return [{ ...base, model: stand }, { ...lid, model: raised }, { ...screen, model: raised, picture, casts: false }];
}
