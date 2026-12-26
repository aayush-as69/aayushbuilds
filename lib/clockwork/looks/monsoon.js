import { hiss, note, vary } from "../../sound.js";
import { clamp, point, turnY } from "../math.js";
import { cardAt, COUNT, footAt, STEP, TALL, WIDE } from "../objects/cards.js";

// The monsoon: storm-blue glass under a dark sky, with rain behind the table and a thin sheet of water on top of it. A
// hand that passes over the water makes ripples, and the button brings a downpour with one slow flash of lightning.
export const paint = {
  uniforms: `
uniform float uTurn, uFlash;  // how far the table has turned, and the light of the lightning
uniform float uForward[12];   // how far each card has stepped towards the reader`,

  inlay: `
// What the water mirrors where the reader looks at it: from 0 to .5 the sky, and from there to 1 the gold of the cards.
float mirror(vec2 p) {
  vec3 eye = vec3(28.3 * sin(uTurn), 6.6, 28.3 * cos(uTurn));
  vec2 wave = vec2(noise(p * 2.3), noise(p * 2.3 + 17.)) + .5 * vec2(noise(p * 6.1 + 5.), noise(p * 6.1 + 29.)) - .75;
  vec3 n = normalize(vec3(wave.x * .04, 1., wave.y * .04)), look = normalize(vec3(p.x, 0., p.y) - eye), up = reflect(look, n);
  float nearest = 40., gold = 0., shade = 0., rough = noise(p * 11. + 40.);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * PI / 6.;
    vec2 ahead = vec2(sin(a), cos(a));
    float t = (6.75 + 1.5 * uForward[i] - dot(p, ahead)) / dot(up.xz, ahead);
    if (t < 0. || t > nearest) continue;
    vec2 at = vec2(abs(dot(p + up.xz * t, vec2(ahead.y, -ahead.x))), up.y * t);
    if (at.x > (at.y < .33 ? .95 : 1.65) || at.y > 4.78) continue;
    nearest = t;
    shade = 1.;
    // The foot has two steps, and the card above it a border.
    float soft = .03 + .03 * t, low = 1. - smoothstep(.17 - soft, .17, at.y);
    float foot = max(low, .8 * (1. - low) * (1. - smoothstep(.66, .66 + soft, at.x)) * (1. - smoothstep(.36 - soft, .36, at.y)));
    float border = min(1.65 - at.x, abs(at.y - .16));
    gold = max(foot * (1. - smoothstep(.97 - soft, .97, at.x)), .75 * (1. - smoothstep(.04, .10 + soft, border))) * max(0., 1. - .15 * t) * (.55 + .6 * rough);
  }
  float grazing = pow(1. + dot(look, n), 5.), cloud = noise(vec2(up.x * 7., up.y * 16.) + 3.);
  float sky = grazing * (1.2 + 1.7 * cloud * cloud) * (1. - .86 * shade);
  return gold > .03 ? .5 + .5 * clamp(gold, 0., 1.) : .49 * clamp(sky, 0., 1.);
}
vec3 inlay(vec2 p) {
  vec2 slot = slots(p);
  float r = length(p), wave = .095 * sin(atan(p.x, p.y) * 48.);
  float gold = max(slot.x, max(ringAt(r, 9.14, .035), max(ringAt(r, 5.55, .035), ringAt(r, 5.35, .014))));
  // Three waves run round the edge, like the ones that are dyed into cloth for the rains.
  gold = max(gold, max(ringAt(r - wave, 8.84, .032), .8 * max(ringAt(r - wave, 8.96, .015), ringAt(r - wave, 8.72, .015))));
  return vec3(gold * 1.5, slot.y, mirror(p));
}`,

  glow: `
// Wet glass mirrors the bright part of the sky in one broad pane, and every edge that faces it shines.
float glow(vec3 place, vec3 normal, int who) {
  float edge = pow(max(dot(normal, vec3(.53, .53, -.66)), 0.), 2.);
  if (who > 11) return .6 * edge;
  // The glass is flat, whatever is engraved under it.
  vec3 pane = normalize(cross(dFdx(place), dFdy(place))), back = reflect(normalize(place - vec3(0, 6.6, 28.3)), pane);
  float slant = back.x + .55 * back.y + .006 * noise(place.xy * 1.3), soft = fwidth(slant);
  float broad = smoothstep(.043, .043 + soft, -slant) * (1. - smoothstep(.05, .34, -slant));
  float narrow = (1. - smoothstep(.034 - soft, .034, -slant)) * smoothstep(.022 - soft, .022, -slant);
  return clamp(edge + (.30 * broad + .20 * narrow) * step(.2, pane.z), 0., 1.);
}`,

  enamel: `
vec3 storm(float tone) {
  vec3 low = mix(vec3(.010, .036, .055), vec3(.036, .143, .205), smoothstep(0., .28, tone));
  return mix(low, vec3(.50, .71, .81), smoothstep(.26, 1., tone));
}
vec3 enamel(float tone, int who, float other) {
  if (who != 12) return storm(tone);
  vec3 water = storm(tone * .8);
  return other > .5 ? mix(water, vec3(.74, .55, .31), (other - .5) * 1.4) : water + vec3(.40, .57, .68) * other * 1.5;
}`,

  light: `
// Cool light from the sky, and more of it while the lightning lasts.
vec3 light(vec3 colour, float glow, float tone) {
  return colour * (1. + .35 * uFlash) + vec3(.60, .77, .88) * glow * (.27 + .58 * uFlash) * (.35 + .65 * tone);
}`,
};

export const back = "/editions/monsoon/back.svg";

// Rain for as long as it lasts, through a filter. The noise runs round, a little slower or faster than it was made.
function shower({ context, out, noise }, at, { long, loud, from, to, pace }) {
  const source = context.createBufferSource(), low = context.createBiquadFilter(), high = context.createBiquadFilter(), level = context.createGain();
  Object.assign(source, { buffer: noise, loop: true });
  source.playbackRate.value = pace;
  low.type = "highpass";
  low.frequency.value = from;
  high.type = "lowpass";
  high.frequency.value = to;
  level.gain.setValueAtTime(0.0001, at);
  level.gain.linearRampToValueAtTime(loud, at + long * 0.26);
  level.gain.setValueAtTime(loud, at + long * 0.55);
  level.gain.linearRampToValueAtTime(0.0001, at + long);
  source.connect(low).connect(high).connect(level).connect(out);
  source.start(at);
  source.stop(at + long);
}

export const sounds = {
  // Rain that swells and fades, drops on the brass, and thunder from far away.
  pour(p, at) {
    shower(p, at, { long: 5.2, loud: 0.05, from: 1300, to: 7600, pace: 1 });
    shower(p, at, { long: 5, loud: 0.07, from: 260, to: 1100, pace: 0.83 });
    for (let i = 0; i < 46; i += 1) { const pitch = vary(1500, 0.5); note(p, at + 0.3 + 3.9 * Math.random(), { from: pitch, to: pitch * 0.7, long: 0.03, loud: 0.012 + 0.02 * Math.random() }); }
    // The deep part, and one that a phone's small speaker can play.
    for (const [after, long, loud] of [[0, 2.4, 0.3], [0.55, 2.6, 0.22], [1.5, 2.2, 0.12]]) {
      shower(p, at + 1.6 + after, { long, loud, from: 30, to: 130, pace: 0.31 });
      shower(p, at + 1.6 + after, { long: long * 0.8, loud: loud * 0.2, from: 130, to: 420, pace: 0.47 });
    }
  },
  drip(p, at) {
    const pitch = vary(620, 0.15);
    note(p, at, { from: pitch, to: pitch * 2.2, long: 0.09, loud: 0.13 });
    hiss(p, at, { from: 2400, long: 0.03, loud: 0.06 });
  },
};

const POUR = 4.2;                 // seconds that the button makes it pour
const FLASH = 1.1;                // when the lightning comes, in seconds after that
const LAKE = -3.8;                // how far the lake lies under the top of the table
const SKY = [1600, 800];          // the size of sky.webp, which lit.avif belongs on
const random = (low, high) => low + Math.random() * (high - low);
const ease = (t) => { const s = clamp(t); return s * s * (3 - 2 * s); };

// Draws something small once, so that it can be stamped from then on.
function stamp(width, height, draw) {
  const sheet = Object.assign(document.createElement("canvas"), { width, height });
  draw(sheet.getContext("2d"));
  return sheet;
}

const drawStreak = () => stamp(8, 128, (ctx) => {
  const along = ctx.createLinearGradient(0, 0, 0, 128);
  for (const [at, solid] of [[0, 0], [0.7, 0.6], [0.94, 1], [1, 0]]) along.addColorStop(at, `rgb(210 231 243 / ${solid})`);
  ctx.fillStyle = along;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.quadraticCurveTo(8, 96, 6.6, 122);
  ctx.quadraticCurveTo(4, 130, 1.4, 122);
  ctx.quadraticCurveTo(0, 96, 4, 0);
  ctx.fill();
});

// The finest rain, far away: a piece of it that is repeated all over the sky.
const drawVeil = () => stamp(512, 512, (ctx) => {
  ctx.strokeStyle = "#d2e7f3";
  for (let i = 0; i < 150; i += 1) {
    const x = Math.random() * 512, y = Math.random() * 512, long = random(9, 20);
    ctx.globalAlpha = random(0.12, 0.42);
    ctx.lineWidth = random(0.6, 1);
    ctx.beginPath();
    // Whatever runs over the lower edge goes on at the top.
    for (const top of [y, y - 512]) { ctx.moveTo(x, top); ctx.lineTo(x, top + long); }
    ctx.stroke();
  }
});

// A bead of water: clear, dark along its upper edge, bright below where the light comes out, and with the sky in it.
const drawBead = () => stamp(48, 48, (ctx) => {
  ctx.translate(24, 24);
  const disc = (x, y, radius, stops) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (const [at, colour] of stops) light.addColorStop(at, colour);
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, 7);
    ctx.fill();
  };
  disc(0, 0, 21, [[0, "#b9d6e42e"], [0.72, "#8fb4c840"], [0.86, "#0b2230a6"], [0.97, "#07182399"], [1, "#07182300"]]);
  disc(4, 12, 15, [[0, "#f3fbffe6"], [0.35, "#d3eaf599"], [1, "#d3eaf500"]]);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(-7.5, -8, 5.4, 3.8, -0.7, 0, 7);
  ctx.fill();
});

// Where the beads sit on one card, in units of the card: a few on its upper edge, and the rest down its two sides.
function sprinkle() {
  const beads = [], size = (most) => 0.05 + most * Math.random() ** 2.6;
  for (let x = random(-0.49, -0.4); x < 0.49; x += random(0.05, 0.24)) beads.push({ x: x * WIDE, y: TALL + 0.012, size: size(0.13) });
  for (const side of [-1, 1]) for (let y = random(0.86, 0.96); y > 0.06; y -= random(0.06, 0.26)) beads.push({ x: side * (WIDE / 2 - random(0.015, 0.11)), y: y * TALL, size: size(0.1) });
  return beads;
}

// The rain behind the table: single drops, and the finest ones as a sheet that is pulled down over the whole sky.
function createRain(small) {
  const streak = drawStreak(), sheet = drawVeil(), most = small ? 180 : 360, few = small ? 85 : 180; // drops in a downpour, and at rest
  const drops = Array.from({ length: most }, (_, i) => ({ x: Math.random(), y: random(-0.12, 1.12), near: i % 9 === 0 ? 1 : (i % 3) * 0.3, vary: random(0.85, 1.15) }));
  let slant = 0.13, count = few, pulled = 0, steep = 0.4, veil = null;

  function step(seconds, heavy) {
    slant = 0.13 + 0.17 * heavy;
    count = few + (most - few) * heavy;
    pulled = (pulled + 430 * (1 + 0.6 * heavy) * seconds) % sheet.height;
    drops.forEach((drop, i) => {
      if (drop.y > 1.12) {
        if (i > count) return;
        Object.assign(drop, { x: Math.random(), y: -0.12 });
      }
      const fall = (0.62 + 0.95 * drop.near) * drop.vary * (1 + 0.5 * heavy) * seconds;
      drop.y += fall;
      drop.x -= fall * slant * steep;
    });
  }

  function draw(paper, { band, quiet }, heavy) {
    const { x: left, y: top, width, height } = band, lean = slant * height;
    // The two buttons under the introduction, which is the second box of words, are as large on every screen.
    const calm = quiet.flatMap((box, i) => (i === 1 ? [box, [box[0], box[3], box[0] + 282, box[3] + 64]] : [box]));
    steep = height / width;
    veil ??= paper.createPattern(sheet, "repeat");
    // Everything is slanted at once, so that each drop is a single stamp.
    const pull = (solid) => {
      paper.transform(1, 0, -slant, 1, 0, 0);
      paper.translate(0, pulled);
      paper.globalAlpha = solid;
      paper.fillStyle = veil;
      paper.fillRect(left + slant * top - lean, top - pulled, width + 2 * lean, height);
    };
    paper.save();
    pull(0.36);
    paper.restore();
    if (heavy) {
      // Whatever there is to read or press stays out of the worst of it.
      paper.save();
      paper.beginPath();
      paper.rect(left, top, width, height);
      calm.forEach(([x0, y0, x1, y1]) => paper.rect(x0, y0, x1 - x0, y1 - y0));
      paper.clip("evenodd");
      pull(0.6 * heavy);
      paper.restore();
    }
    paper.save();
    paper.transform(1, 0, -slant, 1, 0, 0);
    drops.forEach((drop, i) => {
      if (i > count && drop.y < 0) return;
      const { near } = drop, x = left + (((drop.x % 1) + 1) % 1) * width, y = top + drop.y * height;
      const long = (15 + 44 * near) * Math.min(1, height / 700) * (1 + 0.5 * heavy), wide = 1.2 + 0.9 * near;
      const hushed = calm.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y - long < y1);
      paper.globalAlpha = (0.42 - 0.14 * near + 0.14 * heavy) * (hushed ? 0.35 : 1);
      paper.drawImage(streak, x + slant * y - wide / 2, y - long, wide, long);
    });
    paper.restore();
  }
  return { step, draw };
}

// Rings on the water: on the table, which carries them round when it turns, and on the lake below.
function createWater(bead) {
  const rings = [];

  function drawRing(paper, at, turn, { r, angle, y, reach, age, life }) {
    const a = angle - (y ? 0 : turn), x = Math.sin(a) * r, z = Math.cos(a) * r, middle = at([x, y, z]), side = at([x + 1, y, z]), near = at([x, y, z + 1]), t = age / life;
    // The water jumps back once where the drop fell in.
    if (age < 0.34) {
      const up = at([x, y + 3 * age * (1 - age / 0.34), z]), wide = 0.075 * up.scale;
      paper.globalAlpha = 1;
      paper.drawImage(bead, up.x - wide / 2, up.y - wide, wide, wide);
    }
    // A few circles that spread and fade, one inside the other, as they look lying down.
    paper.lineWidth = Math.max(0.9, 0.021 * middle.scale);
    for (let k = 0; k < 3; k += 1) {
      const since = t - k * 0.13;
      if (since <= 0) continue;
      paper.globalAlpha = (1 - t) ** 1.2 * (0.95 - 0.25 * k) * (y ? 0.55 : 1);
      paper.beginPath();
      paper.save();
      paper.transform(side.x - middle.x, side.y - middle.y, near.x - middle.x, near.y - middle.y, middle.x, middle.y);
      paper.arc(0, 0, reach * (1 - (1 - since) ** 2.2) * (1 - 0.1 * k), 0, 7);
      paper.restore();
      paper.stroke();
    }
  }

  return {
    ring({ x, z, reach, turn = 0, y = 0, delay = 0 }) { rings.push({ r: Math.hypot(x, z), angle: Math.atan2(x, z) + turn, y, reach, age: -delay, life: 0.8 + reach * 0.85 }); },
    step(seconds) { grow(rings, seconds); },
    draw(paper, at, turn, y) {
      paper.strokeStyle = "#dcedf6";
      for (const each of rings) if (each.y === y && each.age > 0) drawRing(paper, at, turn, each);
    },
  };
}

// Makes everything in a list older, and takes out what has had its time.
function grow(list, seconds) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    list[i].age += seconds;
    if (list[i].age > list[i].life) list.splice(i, 1);
  }
}

export function live({ still, small, flat, play }) {
  const bead = drawBead(), track = drawStreak(), rain = createRain(small), water = createWater(bead);
  const lit = Object.assign(new Image(), { src: "/editions/monsoon/lit.avif" });
  const beads = Array.from({ length: COUNT }, sprinkle), runs = [], splashes = [], forward = new Float32Array(COUNT);
  let turn = 0, front = 0, lift = [], since = 99, heavy = 0, flash = 0, wait = 0, next = 1.5, last = null;

  // Where a card stands at the moment. The one under the pointer is lifted a little.
  const standing = (index) => cardAt(footAt(turnY(-turn), index, forward[index]), forward[index], lift?.[index] ?? 0);
  // One of the cards in front, up to so many places to the left or right.
  const some = (reach) => (front + Math.floor(random(-reach, reach + 1)) + COUNT) % COUNT;

  // A drop lands somewhere on the part of the water that can be seen, and now and then on the lake beside the table.
  function land() {
    const angle = random(-2.1, 2.1), r = Math.sqrt(random(24, 80)), reach = random(0.45, 0.8) + 0.25 * heavy;
    water.ring({ x: Math.sin(angle) * r, z: Math.cos(angle) * r, reach, turn });
    if (!small && Math.random() < 0.5) water.ring({ x: random(10.8, 17), z: random(-5, 11), y: LAKE, reach: reach * 1.5 });
  }
  // In a downpour the drops also burst on the upper edges of the cards.
  function splash() {
    splashes.push({ card: some(2), x: random(-0.48, 0.48) * WIDE, age: 0, life: 0.34, bits: Array.from({ length: 3 }, () => [random(-1.1, 1.1), random(1.2, 2.3)]) });
  }
  // Now and then a bead lets go and runs down the side of a card. It sticks, slips, and sticks again.
  function letGo() {
    runs.push({ card: some(1), x: (Math.random() < 0.5 ? -1 : 1) * (WIDE / 2 - random(0.035, 0.085)), y: TALL * random(0.72, 0.95), size: random(0.1, 0.13), age: 0, seed: random(0, 6) });
  }
  function run(each, seconds) {
    each.age += seconds;
    each.y -= seconds * (0.12 + 1.5 * Math.max(0, Math.sin(each.age * 2.6 + each.seed)) ** 2 * Math.min(1, each.age));
    if (each.y > 0.05) return true;
    const [x, , z] = point(standing(each.card), [each.x, 0, 0.12]);
    water.ring({ x, z, reach: 0.7, turn });
    return false;
  }

  function pass(seconds) {
    since += seconds;
    heavy = ease(since / 0.7) * (1 - ease((since - POUR + 1.1) / 1.1));
    flash = ease((since - FLASH) / 0.5) * (1 - ease((since - FLASH - 0.5) / 1.5));
    rain.step(seconds, heavy);
    water.step(seconds);
    grow(splashes, seconds);
    wait -= seconds * (1 + 9 * heavy);
    if (wait < 0) { wait = random(0.25, 0.6); land(); if (heavy > 0.2) splash(); }
    next -= seconds * (1 + 3 * heavy);
    if (next < 0) { next = random(2.6, 5.4); letGo(); }
    runs.splice(0, runs.length, ...runs.filter((each) => run(each, seconds)));
  }
  // Whoever asked for less motion sees one moment of it.
  if (still) for (let i = 0; i < 90; i += 1) pass(1 / 30);

  // The same picture as the clouds in the stylesheet, lit from inside, exactly over them. On a phone there are words in front.
  function drawLightning(paper, { x, y, width, height }) {
    if (!flash || !lit.complete || !lit.naturalWidth) return;
    const scale = Math.max(width / SKY[0], height / SKY[1]), [wide, high] = SKY.map((side) => side * scale), [across, down, solid] = matchMedia("(min-width: 1000px)").matches ? [0.76, 0.26, 0.66] : [0.6, 0, 0.14];
    paper.globalAlpha = solid * flash;
    paper.drawImage(lit, x + (width - wide) * across, y + (height - high) * down, wide, high);
  }

  // The beads on one card, those that run down it, and the drops that burst on its edge. `facing` says how much of it is seen.
  function drawBeads(paper, at, index, facing) {
    const model = standing(index), place = (x, y) => at(point(model, [x, y, 0.05]));
    const put = (x, y, size, { solid = 1, tall = 1 } = {}) => {
      const spot = place(x, y), high = size * spot.scale * 1.15, wide = high * Math.min(1, facing + 0.25);
      paper.globalAlpha = solid;
      paper.drawImage(bead, spot.x - wide / 2, spot.y - (high * tall) / 2, wide, high * tall);
    };
    for (const { x, y, size } of beads[index]) put(x, y, size);
    for (const { card, x, y, size, age } of runs) {
      if (card !== index) continue;
      // The wet track it leaves, with small beads that stay behind.
      const from = place(x, Math.min(TALL, y + 0.9 * Math.min(1, age))), to = place(x, y);
      paper.globalAlpha = 0.4;
      paper.drawImage(track, to.x - 1.6, from.y, 3.2, Math.max(1, to.y - from.y));
      for (let k = 1; k < 4; k += 1) if (y + k * 0.24 < TALL * 0.95) put(x + 0.012 * Math.sin(k * 5), y + k * 0.24, 0.045 - 0.008 * k, { solid: 0.8 });
      put(x, y, size, { tall: 1.35 });
    }
    for (const { card, x, age, life, bits } of splashes) {
      if (card === index) for (const [across, up] of bits) put(x + across * age, TALL + up * age - 5 * age * age, 0.05, { solid: 1 - age / life });
    }
  }

  const fill = (paper, corners) => { paper.beginPath(); corners.forEach(({ x, y }) => paper.lineTo(x, y)); paper.fill(); };

  return {
    step(seconds, state) {
      ({ turn, front, lift } = state);
      forward.set(state.forward);
      if (still) return "";
      const before = flash;
      pass(seconds);
      return (flash || before) && !flat ? "table" : "air";
    },

    values: () => ({ uTurn: turn, uFlash: flash, uForward: forward }),

    behind(paper, view) {
      drawLightning(paper, view.band);
      rain.draw(paper, view, heavy);
      water.draw(paper, view.at, turn, LAKE);
    },

    before(paper, { at, cards, width }) {
      // The rings stay inside the brass edge of the table.
      paper.save();
      paper.beginPath();
      for (let i = 0; i < 60; i += 1) { const a = (i / 30) * Math.PI, { x, y } = at([Math.sin(a) * 9.28, 0, Math.cos(a) * 9.28]); paper.lineTo(x, y); }
      paper.clip();
      water.draw(paper, at, turn, 0);
      paper.restore();

      // From the furthest card to the nearest: what lies behind it is wiped away, and then it gets its own beads.
      for (const { index, corners } of cards) {
        const foot = footAt(turnY(-turn), index, forward[index]), facing = (corners[1].x - corners[0].x) / (WIDE * corners[0].scale);
        paper.globalCompositeOperation = "destination-out";
        paper.globalAlpha = 1;
        fill(paper, corners);
        fill(paper, [[-0.95, 0], [0.95, 0], [0.95, 0.3], [-0.95, 0.3]].map(([x, y]) => at(point(foot, [x, y, 0.3]))));
        paper.globalCompositeOperation = "source-over";
        // Where the table is only a picture, the lightning shines on its cards from here.
        if (flat && flash) {
          paper.globalAlpha = 0.17 * flash;
          paper.fillStyle = "#cfe6f5";
          fill(paper, corners);
        }
        if (facing > 0.12 && corners[1].x > 0 && corners[0].x < width) drawBeads(paper, at, index, facing);
      }
    },

    act() { if (since > POUR) { since = 0; play("pour"); } },

    // Whatever touches the water sends out rings from that very place.
    touch({ type, place }) {
      if (!place || still) return;
      const [x, z] = place;
      if (type === "press") {
        water.ring({ x, z, reach: 2.1, turn });
        water.ring({ x, z, reach: 1.5, turn, delay: 0.22 });
        play("drip");
      } else if (!last || Math.hypot(x - last[0], z - last[1]) > 0.7) {
        water.ring({ x, z, reach: random(0.9, 1.2), turn });
        last = place;
      }
    },

    // The card that steps forward pushes the water away.
    turned(index) {
      const angle = index * STEP - turn;
      if (!still) water.ring({ x: Math.sin(angle) * 7.6, z: Math.cos(angle) * 7.6, reach: 2, turn, delay: 0.1 });
    },
  };
}
