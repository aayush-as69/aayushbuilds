import { clamp } from "../math.js";
import { COUNT, TALL, WIDE } from "../objects/cards.js";
import { BASE, glassFor, WIDEST } from "./scene.js";

// All the snow that is in the air, and how much has settled. Flakes inside the glass live in the table's own space, so
// that they circle the cards and pass behind them. The ones outside, and the ones that fall off buttons, live on the
// picture. For each of them `air` gets seven numbers: across, down, distance, size, how solid, spin and shape.
export const FIELDS = 7;
const random = (low, high) => low + Math.random() * (high - low);

export function createWeather({ inside = 170, spare = 210, outside = 150, loose = 90 } = {}) {
  const air = new Float32Array((inside + spare + outside + loose) * FIELDS);
  const snow = { table: 0.62, cards: new Float32Array(COUNT).fill(0.78) };
  const gale = [0, 0, 0, 0]; // for the finest snow: how strong the storm is, how far it has turned and sunk, how high it reaches
  let storm = 0, time = Math.random() * 60, { middle, half } = glassFor(WIDEST), wind = 0, whirl = 0, band = [1, 1], unit = 1;

  const make = (count, each) => Array.from({ length: count }, (_, i) => each(i));
  // Somewhere in the glass, near the top for one that has just begun to fall.
  function drop(flake, top) {
    const angle = random(0, Math.PI * 2), r = Math.sqrt(Math.random()), y = top ? random(0.62, 0.92) : random(-0.42, 0.9);
    const across = Math.sqrt(Math.max(0, 1 - y * y)) * r * 0.94;
    return Object.assign(flake, {
      x: Math.cos(angle) * across * half[0], y: middle[1] + y * half[1], z: Math.sin(angle) * across * half[2],
      vx: 0, vy: 0, vz: 0, rest: 0, shown: 0,
    });
  }
  const within = make(inside + spare, (i) => drop({
    size: random(0.055, 0.125) * (i % 8 ? 1 : 1.75), fall: random(0.32, 0.8), seed: random(0, 100), spin: random(0, 6), rate: random(-0.9, 0.9), pace: random(0.75, 1.3), spare: i >= inside, alive: i < inside,
  }, false));
  // One in four is close to the reader and out of focus. The rest are beyond the table.
  const beyond = make(outside, (i) => ({
    x: Math.random(), y: Math.random(), near: i % 4 === 0, far: i % 4 === 0 ? random(8.5, 14) : random(36, 62), size: random(0.05, 0.12), fall: random(0.5, 1.1),
    seed: random(0, 100), spin: random(0, 6), rate: random(-0.7, 0.7), vx: 0, vy: 0,
  }));
  const fallen = make(loose, () => ({ life: 0 }));
  let nextSpare = inside, nextLoose = 0;

  function release(set) {
    for (let tries = 0; tries < spare; tries += 1) {
      const flake = within[nextSpare];
      nextSpare = nextSpare + 1 < within.length ? nextSpare + 1 : inside;
      if (!flake.alive) return Object.assign(flake, { alive: true, rest: 0, shown: 1, vx: 0, vy: 0, vz: 0, ...set });
    }
    return null;
  }

  // Snow comes off the top of a card. `model` says where the card is.
  function shed(model, count, force = 1) {
    for (let i = 0; i < count; i += 1) {
      const x = random(-0.5, 0.5) * WIDE, y = TALL + random(0.02, 0.2), z = random(-0.2, 0.25), out = random(0.2, 1.1) * force;
      release({
        x: model[0] * x + model[4] * y + model[8] * z + model[12], y: model[1] * x + model[5] * y + model[9] * z + model[13], z: model[2] * x + model[6] * y + model[10] * z + model[14],
        vx: model[8] * out + random(-0.6, 0.6) * force, vy: random(-0.2, 1.1) * force, vz: model[10] * out + random(-0.6, 0.6) * force,
      });
    }
  }

  // One step. `spin` is how fast the table turns.
  function step(seconds, { spin = 0, moving = true } = {}) {
    time += seconds;
    storm *= Math.exp(-seconds / 2.2);
    if (storm < 0.015) storm = 0;
    gale[0] = clamp((storm - 0.05) / 0.45) ** 1.4;
    gale[1] += seconds * storm * 2.5;
    gale[2] += seconds * (0.3 + 1.1 * (1 - gale[0]));
    gale[3] = storm ? Math.min(16, gale[3] + seconds * 22) : 0;
    // Snow settles again within a minute, and flies off when the table turns or shakes.
    const settle = seconds / 60, loss = Math.abs(spin) * seconds * 0.42 + storm * seconds * 1.6;
    snow.table = clamp(snow.table + settle * (1.02 - snow.table) - loss * 0.42 * snow.table, 0.16, 1);
    for (let i = 0; i < COUNT; i += 1) snow.cards[i] = clamp(snow.cards[i] + settle * 1.5 * (1.05 - snow.cards[i]) - loss * snow.cards[i], 0.05, 1);
    if (!moving) return;

    wind = 0.55 * Math.sin(time * 0.17) + 0.4 * Math.sin(time * 0.41 + 2) + 0.25 * Math.sin(time * 0.97 + 1);
    // The air inside goes round with the storm and with the table, along the oval of the glass.
    const drag = 1 - Math.exp(-seconds * 1.7);
    whirl += (storm * 1.3 - spin * 0.2 - whirl) * (1 - Math.exp(-seconds * 5));
    for (const flake of within) {
      if (!flake.alive) continue;
      flake.spin += flake.rate * seconds * (1 + storm * 5);
      if (flake.rest > 0) {
        // Lying on the table, and carried round by it.
        flake.rest -= seconds;
        const c = Math.cos(-spin * seconds), s = Math.sin(-spin * seconds), { x, z } = flake;
        flake.x = c * x + s * z;
        flake.z = c * z - s * x;
        if (storm > 0.2 && Math.random() < storm * seconds * 9) Object.assign(flake, { rest: 0, vy: random(2.4, 7) * Math.min(1.2, storm), vx: random(-1.5, 1.5), vz: random(-1.5, 1.5) });
        else if (flake.rest < 0.6) flake.shown = Math.max(0, flake.rest / 0.6);
        if (flake.rest <= 0 && flake.vy <= 0) { if (flake.spare) flake.alive = false; else drop(flake, true); }
        continue;
      }
      flake.shown = Math.min(1, flake.shown + seconds * 1.4);
      const about = whirl * flake.pace * seconds, c = Math.cos(about), s = Math.sin(about), across = flake.x / half[0], deep = flake.z / half[2];
      flake.x = (c * across + s * deep) * half[0];
      flake.z = (c * deep - s * across) * half[2];
      const lift = storm * 3 * (0.12 + 0.9 * Math.sin(flake.seed * 3 + time * 2.3)) - flake.fall * (1 + 0.25 * Math.sin(time * 1.1 + flake.seed));
      const wantX = 0.42 * Math.sin(flake.y * 0.9 + time * 0.8 + flake.seed) + storm * 1.6 * Math.sin(time * 5.1 + flake.seed * 2);
      const wantZ = 0.42 * Math.cos(flake.y * 0.8 + time * 0.7 + flake.seed * 1.7) + storm * 1.6 * Math.cos(time * 4.3 + flake.seed);
      flake.vx += (wantX - flake.vx) * drag;
      flake.vz += (wantZ - flake.vz) * drag;
      flake.vy += (lift - flake.vy) * drag;
      flake.x += flake.vx * seconds;
      flake.y += flake.vy * seconds;
      flake.z += flake.vz * seconds;
      // The glass holds it in.
      const gx = flake.x / half[0], gy = (flake.y - middle[1]) / half[1], gz = flake.z / half[2], out = Math.hypot(gx, gy, gz);
      if (out > 0.95) {
        const back = 0.95 / out;
        flake.x *= back; flake.z *= back; flake.y = middle[1] + (flake.y - middle[1]) * back;
        flake.vx *= 0.5; flake.vz *= 0.5; if (flake.vy > 0) flake.vy *= -0.2;
      }
      if (flake.y < BASE + 0.05) Object.assign(flake, { y: BASE + 0.05, rest: random(1.2, 5), vx: 0, vy: 0, vz: 0 });
    }

    const ease = 1 - Math.exp(-seconds * 1.3), fit = unit / 21; // `fit`: pixels for one unit at the table's distance
    for (const flake of beyond) {
      const scale = 21 / flake.far;
      flake.spin += flake.rate * seconds;
      flake.vx += ((wind * 1.3 + 0.5 * Math.sin(time * 0.9 + flake.seed)) * fit * scale - flake.vx) * ease;
      flake.vy += (flake.fall * 1.15 * fit * scale - flake.vy) * ease;
      flake.x += (flake.vx * seconds) / band[0];
      flake.y += (flake.vy * seconds) / band[1];
      if (flake.y > 1.03) Object.assign(flake, { y: -0.03, x: Math.random(), vx: 0 });
      if (flake.x > 1.03) flake.x = -0.03;
      if (flake.x < -0.03) flake.x = 1.03;
    }
    for (const flake of fallen) {
      if (flake.life <= 0) continue;
      flake.life -= seconds;
      flake.vy += 520 * seconds * flake.weight;
      flake.vx *= 1 - seconds * 1.6;
      flake.x += flake.vx * seconds;
      flake.y += flake.vy * seconds;
    }
  }

  // Writes every flake that can be seen into `air`. `view` turns places in the table's space into places on `sheet`, and
  // `words` are boxes on the page where the snow should not get in the way.
  function place({ view, sheet, size, zoom, ratio = 1, words = [] }) {
    band = size;
    unit = zoom;
    let at = 0;
    const put = (x, y, far, wide, solid, spin) => {
      const pixels = clamp(wide * ratio, 1.6, 64), base = at * FIELDS;
      air[base] = x; air[base + 1] = y; air[base + 2] = far; air[base + 3] = pixels * (wide > 6.5 ? 1.35 : 1.5);
      air[base + 4] = solid; air[base + 5] = spin; air[base + 6] = wide > 6.5 && far > 15 ? 1 : 0;
      at += 1;
    };
    const faint = (x, y) => (words.some(([left, top, right, bottom]) => x > left * ratio && x < right * ratio && y > top * ratio && y < bottom * ratio) ? 0.3 : 1);
    const over = (flake, wide, solid) => {
      const x = flake.x * size[0], y = flake.y * size[1], wanted = faint(x, y);
      // It fades in and out at the edge of the words.
      flake.dim = flake.dim === undefined ? wanted : flake.dim + (wanted - flake.dim) * 0.08;
      put(x, y, flake.far, wide, solid * flake.dim, flake.spin);
    };
    const far = (flake) => over(flake, (flake.size * zoom) / flake.far / ratio, 0.62);
    for (const flake of beyond) if (!flake.near) far(flake);
    for (const flake of within) {
      if (!flake.alive || flake.shown <= 0) continue;
      const { x, y, z } = flake, w = view[3] * x + view[7] * y + view[11] * z + view[15];
      if (w < 7) continue;
      const across = ((view[0] * x + view[4] * y + view[8] * z + view[12]) / w) * 0.5 + 0.5, down = 0.5 - ((view[1] * x + view[5] * y + view[9] * z + view[13]) / w) * 0.5;
      put(sheet.x + across * sheet.width, sheet.y + down * sheet.height, w, (flake.size * zoom) / w / ratio, 0.95 * flake.shown, flake.spin);
    }
    const behind = at;
    // The near ones are out of focus: larger, softer and fainter.
    for (const flake of beyond) if (flake.near) over(flake, Math.min(6.4, (flake.size * zoom) / flake.far / ratio), 0.34);
    for (const flake of fallen) if (flake.life > 0) put(flake.x * ratio, flake.y * ratio, 7, flake.size, Math.min(1, flake.life * 2), 0);
    return { behind, front: at - behind };
  }

  // Someone's hand, at [x, y] on the picture and moving that fast, pushes the air around it.
  function gust(x, y, vx, vy, { view, sheet, zoom }) {
    const reach = 150 * (sheet.ratio ?? 1), push = (dx, dy) => { const d = (dx * dx + dy * dy) / (reach * reach); return d < 1 ? (1 - d) ** 2 : 0; };
    for (const flake of beyond) {
      const near = push(flake.x * band[0] - x, flake.y * band[1] - y);
      if (near) { flake.vx += vx * near * 0.32; flake.vy += vy * near * 0.32; }
    }
    for (const flake of within) {
      if (!flake.alive || flake.rest > 0) continue;
      const w = view[3] * flake.x + view[7] * flake.y + view[11] * flake.z + view[15];
      const across = sheet.x + (((view[0] * flake.x + view[4] * flake.y + view[8] * flake.z + view[12]) / w) * 0.5 + 0.5) * sheet.width;
      const down = sheet.y + (0.5 - ((view[1] * flake.x + view[5] * flake.y + view[9] * flake.z + view[13]) / w) * 0.5) * sheet.height;
      const near = push(across - x, down - y);
      if (near) { flake.vx += clamp((vx * w) / zoom, -14, 14) * near * 0.45; flake.vy += clamp((-vy * w) / zoom, -14, 14) * near * 0.45; }
    }
  }

  // Snow slides off something on the page: a box from the picture's top left corner, in the page's own pixels.
  function spill({ x, y, width }, count = 26) {
    for (let i = 0; i < count; i += 1) {
      Object.assign(fallen[nextLoose], { x: x + Math.random() * width, y: y + random(-4, 2), vx: random(-26, 26), vy: random(-30, 25), size: random(2.2, 5.2), weight: random(0.5, 1), life: random(0.7, 1.5) });
      nextLoose = (nextLoose + 1) % loose;
    }
  }

  // Everything that lies on the table goes up into the air.
  function shake(force = 1) {
    storm = Math.min(1.7, storm + force);
    for (let i = 0; i < spare * 0.72 * force; i += 1) {
      const angle = random(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 0.82;
      release({
        x: Math.cos(angle) * r * half[0] * 0.85, y: BASE + 0.1, z: Math.sin(angle) * r * half[2] * 0.85, shown: 0.2,
        vx: random(-2, 2), vy: random(2, 8.5) * force, vz: random(-2, 2), rest: 0,
      });
    }
    for (const flake of within) if (flake.alive) { flake.vy += random(0, 5) * force; flake.vx += random(-3, 3) * force; flake.vz += random(-3, 3) * force; }
  }

  return {
    air, snow, step, place, gust, spill, shed, shake,
    gale,
    get storm() { return storm; },
    get time() { return time; },
    fit(glass) { ({ middle, half } = glass); },
    // For a picture that doesn't move: let it snow for a while first.
    settle(seconds = 9) { for (let t = 0; t < seconds; t += 0.05) step(0.05); Object.assign(snow, { table: 0.86 }); snow.cards.fill(0.92); },
  };
}
