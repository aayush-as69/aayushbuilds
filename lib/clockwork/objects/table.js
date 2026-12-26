import { chain, move, turnX, turnY } from "../math.js";
import { BRASS, circle, DIAL, ENAMEL, gear, PICTURE, STEEL } from "../mesh.js";
import { COUNT } from "./cards.js";

export const TEETH = 144;
export const SMALL = 24; // teeth on the crank's gear, so it goes round six times for every turn of the table
const PITCH = 10.12;
const reach = (PITCH * SMALL) / TEETH;
const CRANK = 0.98; // where the crank stands, as an angle round the table

const flat = [turnX(Math.PI / 2)];

// The part that turns: a green dial set in a brass rim, a band with a name round it, and a gear.
export function buildDial(mesh) {
  mesh.use(DIAL).lathe([[9.3, 0], [0, 0]], { sides: 96 });
  mesh.use(BRASS).lathe([[9.62, -0.10], [9.66, -0.04], [9.66, 0.04], [9.58, 0.11], [9.40, 0.11], [9.30, 0.03], [9.30, -0.02]], { sides: 180, upright: true });
}

export function buildBand(mesh) {
  mesh.use(PICTURE).lathe([[9.5, -0.86], [9.5, -0.08]], { sides: 180, wraps: COUNT });
}

export function buildGear(mesh) {
  mesh.at(flat, () => mesh.use(BRASS).sheet(gear(TEETH, 9.94, 10.32), circle(8.8, TEETH * 5), 0.84, 1.28, { bevel: 0.03 }));
  mesh.use(BRASS).lathe([[9.1, -1.58], [9.42, -1.52], [9.46, -1.44], [9.42, -1.36], [9.3, -1.28]], { sides: 180, upright: true });
}

export function buildTop(mesh) {
  buildDial(mesh);
  buildBand(mesh);
  buildGear(mesh);
}

// The part that stays put: the drum under the table, and the post the crank stands on.
export function buildPost(mesh) {
  const x = Math.sin(CRANK) * (PITCH + reach), z = Math.cos(CRANK) * (PITCH + reach);
  mesh.at([move(x, 0, z)], () => {
    mesh.use(BRASS).lathe([[0, -3.8], [1.15, -3.8], [1.2, -3.6], [0.9, -3.45], [0.5, -3.2], [0.34, -2.8], [0.32, -1.8], [0.46, -1.58], [0.46, -1.38]], { sides: 32, upright: true });
  });
}

export function buildFoot(mesh) {
  mesh.use(ENAMEL).lathe([[9.0, -8], [9.0, -1.4]], { sides: 144 });
  buildPost(mesh);
}

export function buildCrank(mesh) {
  mesh.at(flat, () => mesh.use(BRASS).sheet(gear(SMALL, reach - 0.18, reach + 0.20), circle(0.5, SMALL * 5), 0.86, 1.26, { bevel: 0.03 }));
  mesh.use(BRASS).lathe([[0.62, -1.36], [0.62, -0.72], [0.4, -0.6], [0.2, -0.45], [0.18, 0.9], [0.27, 0.96], [0.27, 1.16], [0.16, 1.28], [0, 1.3]], { sides: 24, upright: true });
  // The handle: an arm with a turned knob on its end.
  mesh.at([move(0.75, 1.06, 0)], () => mesh.use(BRASS).box(1.7, 0.13, 0.26, 0.04));
  mesh.at([move(1.5, 1.1, 0)], () => mesh.use(STEEL).lathe([[0, 0], [0.1, 0.02], [0.12, 0.1], [0.24, 0.3], [0.29, 0.62], [0.22, 0.92], [0.1, 1.02], [0, 1.04]], { sides: 20 }));
}

// Turns against the table, and is lined up so that the teeth meet in the gaps.
export function crankAt(turn) {
  const ratio = TEETH / SMALL;
  return chain(
    move(Math.sin(CRANK) * (PITCH + reach), 0, Math.cos(CRANK) * (PITCH + reach)),
    turnY(CRANK + Math.PI + Math.PI / SMALL + turn * ratio + CRANK * ratio),
  );
}
