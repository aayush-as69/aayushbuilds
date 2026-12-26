import { clamp, cross, move, subtract, turnX, turnY, unit } from "../math.js";
import { BRASS, ENAMEL } from "../mesh.js";
import { COUNT, STEP } from "../objects/cards.js";
import { chime, hiss } from "../../sound.js";

// Diwali: aubergine enamel, a gold rangoli on the table, and twelve clay lamps on its rim that light one after another.

const RIM = 9.48; // how far from the middle the lamps stand
const WICK = [0, 0.56, RIM + 0.46]; // where a lamp's flame starts, before the lamp is turned to its place
const between = (lamp) => (lamp + 0.5) * STEP; // each lamp stands between its card and the next one

export const paint = {
  uniforms: `uniform float uLit[12]; uniform float uTurned;`,

  // A lotus of twelve petals between the cards and twelve more behind them, in lines as fine as the screen allows.
  inlay: `
float stroke(float d, float width, float soft) {
  float w = max(width, soft * .45);
  return 1. - smoothstep(w, w + soft, abs(d));
}
float line(float d, float width) { return stroke(d, width, fwidth(d)); }
// The twelfth part of the table a place is in: x across from its middle, y outwards.
vec2 twelfth(vec2 p, float from) {
  float a = (fract(atan(p.x, p.y) / (PI / 6.) + from) - .5) * PI / 6.;
  return length(p) * vec2(sin(a), cos(a));
}
// A petal of a lotus: how far a place is outside it, how wide it is there, and how far along it that is from 0 to 1.
vec3 petal(vec2 q, float from, float to, float wide) {
  float s = clamp((q.y - from) / (to - from), .001, .999), h = wide * 2.62 * pow(s, .55) * pow(1. - s, .92);
  float slope = min(h * (.55 / s - .92 / (1. - s)) / (to - from), 2.), off = q.y - clamp(q.y, from, to);
  float side = abs(q.x) - h;
  return vec3((off == 0. ? side : length(vec2(max(side, 0.), off))) / sqrt(1. + slope * slope), h, s);
}
// Lines that run from the foot of a petal to its tip.
float veins(vec2 q, vec3 petal, float count) {
  float y = q.x / petal.y * count, size = petal.y / count;
  return stroke((y - round(y)) * size, .008, fwidth(y) * size) * smoothstep(.96, .80, petal.z);
}
float bead(vec2 q, float x, float y, float size) { return within(length(vec2(abs(q.x) - x, q.y - y)), size); }

vec3 inlay(vec2 p) {
  float r = length(p);
  vec2 s = slots(p), n = twelfth(p, 0.), f = twelfth(p, .5);
  float gold = max(max(ringAt(r, 9.13, .035), ringAt(r, 5.42, .03)), ringAt(r, 5.26, .012)), tint = 0.;

  // The petals behind, with the cards' slots for their middle lines.
  vec3 far = petal(f, 5.42, 8.86, 1.40);
  float on = step(far.x, 0.);
  gold = max(gold, max(line(far.x, .028), on * max(line(far.x + .11, .012), .8 * veins(f, far, 3.) * step(.11, -far.x))));
  tint = on * .30 * far.z;

  // The petals in front, each with a smaller one in it and a flame in that.
  vec3 near = petal(n, 5.42, 8.72, 1.40), inner = petal(n, 5.42, 7.98, .80), flame = petal(n, 6.10, 7.32, .27);
  float front = mix(line(flame.x, .016), .75 * veins(n, near, 4.) * step(.11, -near.x), step(0., inner.x));
  front = max(front, max(max(line(near.x + .11, .014), line(inner.x, .020)), max(bead(n, 0., 7.55, .045), bead(n, 0., 8.24, .05))));
  if (flame.x < 0.) front = n.x > 0. ? .95 : .55;
  on = step(near.x, 0.);
  gold = max(mix(gold, front, on), line(near.x, .036));
  tint = mix(tint, inner.x < 0. ? 1. : .35 + .35 * near.z, on);

  // Beads along the rim and between the tips.
  float turn = atan(p.x, p.y) / (2. * PI);
  vec2 rim = vec2((fract(turn * 96.) - .5) / 96. * 2. * PI * r, r);
  gold = max(gold, bead(rim, 0., 8.99, .035));
  gold = max(gold, max(bead(n, 1.12, 8.46, .055), max(bead(n, 1.00, 8.70, .035), bead(n, 1.26, 8.68, .035))));

  // The middle of the flower, which shows between the cards.
  vec3 heart = petal(n, 1.3, 5.1, .92), core = petal(f, 1.3, 4.4, .70);
  float middle = max(max(line(heart.x, .026), line(core.x, .022) * step(0., heart.x)), line(heart.x + .10, .012) * step(heart.x, 0.));
  middle = max(middle, max(max(ringAt(r, 5.26, .012), ringAt(r, 1.3, .03)), max(ringAt(r, 1.05, .015), within(r, .32))));
  gold = mix(gold, middle, step(r, 5.26));
  tint = mix(tint, heart.x < 0. ? .6 : .15, step(r, 5.26));

  // More than 1 is brighter brass, for lines that are seen from so low.
  return vec3(max(gold * 1.55 * (1. - s.y), s.x), s.y, tint);
}`,

  // The light of the three lamps nearest to a place.
  glow: `
float glow(vec3 place, vec3 normal, int who) {
  float at = floor((atan(place.x, place.z) + uTurned) / (PI / 6.)), light = 0.;
  for (float i = -1.; i < 2.; i++) {
    float angle = (at + i + .5) * PI / 6. - uTurned;
    vec3 to = vec3(sin(angle) * 9.9, .95, cos(angle) * 9.9) - place;
    float far = dot(to, to);
    light += uLit[int(mod(at + i, 12.))] * (.25 + .75 * max(dot(normal, to) / sqrt(far), 0.)) / (.7 + .8 * far);
  }
  return light;
}`,

  // Lamplight is added to what is there, so that gold turns warmer under it and never white.
  light: `
vec3 light(vec3 colour, float glow, float tone) {
  return 1. - (1. - colour * (1. + .3 * glow)) * (1. - vec3(1., .60, .25) * glow * (.12 + .72 * tone));
}`,

  // Warm shade in the gold, because the site's own is shaded with green.
  gold: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c = c * vec3(1.04, .975, .90) + vec3(.055, -.010, -.070) * k;
  return mix(c, vec3(dot(c, vec3(.42, .46, .12))) * vec3(1.26, .94, .62), .9 * smoothstep(.70, .05, tone));
}`,

  enamel: `
vec3 enamel(float tone, int who, float other) {
  if (who > 13) {
    vec3 clay = mix(vec3(.13, .035, .015), vec3(.58, .23, .09), smoothstep(0., .34, tone));
    return mix(clay, vec3(.98, .66, .38), smoothstep(.32, 1., tone));
  }
  vec3 low = mix(vec3(.050, .010, .046), vec3(.205, .048, .180), smoothstep(0., .28, tone));
  low = mix(low, mix(vec3(.070, .008, .035), vec3(.36, .055, .185), smoothstep(0., .28, tone)), other);
  return mix(low, vec3(.70, .44, .60), smoothstep(.26, 1., tone));
}`,
};

// A surface from rings of points, with a smooth normal at each of them.
function skin(mesh, rings) {
  const at = (j, i) => rings[clamp(j, 0, rings.length - 1)][(i + rings[0].length) % rings[0].length];
  const rows = rings.map((ring, j) => ring.map((place, i) => {
    const across = subtract(at(j, i + 1), at(j, i - 1)), along = subtract(at(j + 1, i), at(j - 1, i));
    return mesh.vertex(place, unit(cross(across, along)), j * 0.05, i * 0.1);
  }));
  for (let j = 0; j + 1 < rows.length; j += 1) for (let i = 0; i < rows[j].length; i += 1) {
    const next = (i + 1) % rows[j].length;
    mesh.quad(rows[j][i], rows[j][next], rows[j + 1][next], rows[j + 1][i]);
  }
}

// One turn round the lamp at a height. Its lip is pinched into a spout on the outer side, where the wick lies.
const SIDES = 36;
const ring = (radius, y, pinch) => Array.from({ length: SIDES }, (_, i) => {
  const angle = (i / SIDES) * Math.PI * 2, near = Math.min(angle, Math.PI * 2 - angle), spout = pinch * Math.exp(-((near / 0.42) ** 2));
  const r = radius * (1 + 0.30 * spout - 0.05 * pinch * Math.sin(near));
  return [Math.sin(angle) * r, y + 0.05 * spout, Math.cos(angle) * r];
});

function lamp(mesh) {
  mesh.use(ENAMEL);
  skin(mesh, [[0.17, 0, 0], [0.21, 0.02, 0], [0.22, 0.06, 0], [0.31, 0.12, 0.1], [0.42, 0.21, 0.45], [0.49, 0.32, 0.9], [0.50, 0.37, 1], [0.475, 0.385, 1], [0.44, 0.36, 1], [0.40, 0.30, 0.9]].map((each) => ring(...each)));
  mesh.use(BRASS);
  skin(mesh, [[0.41, 0.315, 0.9], [0.2, 0.32, 0.3], [0.001, 0.32, 0]].map((each) => ring(...each)));
  skin(mesh, [[0.502, 0.350, 1], [0.520, 0.372, 1], [0.502, 0.394, 1]].map((each) => ring(...each)));
  // The wick, from the oil over the lip.
  mesh.at([move(0, 0.40, 0.42), turnX(-0.5)], () => mesh.use(BRASS).box(0.05, 0.05, 0.24, 0.012));
}

export const back = "/editions/diwali/back.svg";
export const pieces = {
  lamps(mesh) { for (let i = 0; i < COUNT; i += 1) mesh.at([turnY(between(i)), move(0, 0.11, RIM)], () => lamp(mesh)); },
};
export const parts = (groups, { table }) => [{ ...groups.lamps, model: table, who: 14 }];

// Twelve notes going up, one for each lamp.
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3];
let next = 0; // the one that the next lamp plays

export const sounds = {
  lamp(p, at) { chime(p, at, NOTES[next], 0.045); },
  breath(p, at) { hiss(p, at, { from: 1100, to: 320, long: 0.75, loud: 0.12, sharp: 0.7, swell: 0.16 }); },
};

const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };
const paperOf = (width, height) => { const sheet = Object.assign(document.createElement("canvas"), { width, height }); return [sheet, sheet.getContext("2d")]; };

// A flame, worked out dot by dot once and then stamped. It has the shape of the petals on the table: nearly white inside,
// then yellow, orange at the edge and hardly there at its foot.
function drawFlame() {
  const [sheet, ctx] = paperOf(56, 112);
  for (let i = 0; i < 56 * 112; i += 1) {
    const x = i % 56, y = Math.floor(i / 56), up = 1 - (y + 0.5) / 112, off = Math.abs((x + 0.5) / 28 - 1) / (1.25 * up ** 0.45 * (1 - up) ** 0.95 + 0.02);
    const body = 1 - smooth(0.62, 1.3, off), foot = smooth(0, 0.16, up), heart = (1 - smooth(0.1, 0.85, off)) * smooth(0.04, 0.22, up) * (1 - smooth(0.55, 0.92, up));
    const green = 0.52 + 0.30 * body * foot + 0.16 * heart, blue = 0.12 + 0.24 * body * foot + 0.52 * heart;
    ctx.fillStyle = `rgb(255 ${green * 255} ${blue * 255} / ${body * (0.25 + 0.75 * foot)})`;
    ctx.fillRect(x, y, 1, 1);
  }
  return sheet;
}
// The light around it.
function drawHalo() {
  const [sheet, ctx] = paperOf(64, 64), light = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, solid] of [[0, 1], [0.12, 0.75], [0.25, 0.53], [0.5, 0.22], [0.75, 0.05], [1, 0]]) light.addColorStop(at, `rgb(255 140 41 / ${solid})`);
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 64, 64);
  return sheet;
}

const BREATH = 1.2, PACE = 0.19; // seconds from the breath of wind to the first lamp, and from each lamp to the next
const SMOKE = 1.6; // seconds that a lamp smokes after it was blown out

export function live({ still, play }) {
  const lamps = Array.from({ length: COUNT }, () => ({ size: still ? 1 : 0, speed: 0, burning: still, stir: 0 }));
  const lit = new Float32Array(COUNT), flame = drawFlame(), halo = drawHalo();
  let time = 0, turned = 0, front = 0, wind = 0, lean = 0, hand = null, plan = [], wisps = [];

  // Lights the lamps one after another, from the one beside the front card and once round the table.
  function lightAll(wait, aloud) {
    for (let i = 0; i < COUNT; i += 1) plan.push({ at: time + wait + i * PACE, lamp: (front + i) % COUNT, burning: true, note: aloud ? i : null });
  }

  function step(seconds, now) {
    turned = now.turn;
    if (still) return "";
    if (!time) { front = now.front; lightAll(0.7, false); }
    time += seconds;
    front = now.front;
    wind *= Math.exp(-seconds * 2.4);
    lean += (clamp(now.spin * 0.22, -0.8, 0.8) - lean) * (1 - Math.exp(-seconds * 9));
    for (const { lamp, burning, note } of plan.filter(({ at }) => at <= time)) {
      lamps[lamp].burning = burning;
      if (!burning) wisps.push({ lamp, age: 0 });
      else if (note !== null) { next = note; play("lamp"); }
    }
    plan = plan.filter(({ at }) => at > time);
    // Each flame is on a spring, so it flares up before it settles.
    let changed = false;
    for (const lamp of lamps) {
      const wanted = lamp.burning ? 1 : 0;
      lamp.speed += ((wanted - lamp.size) * 190 - lamp.speed * 15) * seconds;
      lamp.size += lamp.speed * seconds;
      lamp.stir *= Math.exp(-seconds * 3);
      if (Math.abs(wanted - lamp.size) < 0.004 && Math.abs(lamp.speed) < 0.05) Object.assign(lamp, { size: wanted, speed: 0 }); else changed = true;
    }
    for (const wisp of wisps) wisp.age += seconds;
    wisps = wisps.filter(({ age }) => age < SMOKE);
    return changed ? "table" : "air";
  }

  // The lamps on the far side are drawn behind the table, where the cards hide them.
  function flames(paper, view, back) {
    lamps.forEach((lamp, i) => {
      const { size, stir } = lamp, angle = between(i) - turned, z = Math.cos(angle) * WICK[2];
      if (size <= 0.01 || (z < 3.5) !== back) return;
      const spot = lamp.spot = view.at([Math.sin(angle) * WICK[2], WICK[1], z]);
      const t = view.still ? 0 : view.time, words = view.quiet.some(([left, top, right, bottom]) => spot.x > left && spot.x < right && spot.y > top - 20 && spot.y < bottom + 20);
      const there = words ? 0.2 : view.small ? 1 : 0.3 + 0.7 * smooth(0, 190, spot.x), high = spot.scale * 0.76 * Math.max(0, size);
      const way = lean * Math.cos(angle) + wind * 1.2 + stir + 0.035 * Math.sin(t * 1.9 + i * 2.4) + 0.025 * Math.sin(t * 4.7 + i * 1.3);
      const tall = high * (1 + 0.035 * Math.sin(t * 6.1 + i * 3.1) + 0.03 * Math.sin(t * 9.7 + i)), glow = spot.scale * 1.7 * (0.96 + 0.04 * Math.sin(t * 5.3 + i * 1.7));
      paper.globalAlpha = 0.5 * there * Math.min(1, size);
      paper.drawImage(halo, spot.x - glow, spot.y - glow - high * 0.4, glow * 2, glow * 2);
      paper.globalAlpha = there;
      paper.save();
      paper.transform(1, 0, -way, 1, spot.x, spot.y);
      paper.drawImage(flame, -high * 0.24, -tall, high * 0.48, tall);
      paper.restore();
    });
    // A thread of smoke goes up from each lamp that was blown out, but not as far as the names on the cards.
    paper.strokeStyle = "#d9c4dc";
    paper.lineCap = paper.lineJoin = "round";
    for (const { lamp, age } of wisps) {
      const angle = between(lamp) - turned, z = Math.cos(angle) * WICK[2];
      if ((z < 3.5) !== back) continue;
      const foot = view.at([Math.sin(angle) * WICK[2], WICK[1], z]);
      for (const [wide, solid] of [[0.16, 0.14], [0.05, 0.32]]) {
        paper.globalAlpha = solid * Math.sin(Math.PI * clamp(age / SMOKE) ** 0.6) * (view.small ? 1 : smooth(0, 190, foot.x));
        paper.lineWidth = wide * foot.scale;
        paper.beginPath();
        for (let up = 0; up <= 1; up += 0.1) paper.lineTo(foot.x + foot.scale * up * (0.10 * age + 0.13 * Math.sin(up * 7 - age * 3.4 + lamp * 2)), foot.y - foot.scale * up * (0.3 + 0.34 * age));
        paper.stroke();
      }
    }
    paper.globalAlpha = 1;
  }

  return {
    step,
    values() { lamps.forEach(({ size }, i) => { lit[i] = clamp(size, 0, 1.2); }); return { uLit: lit, uTurned: turned }; },
    behind(paper, view) { flames(paper, view, true); },
    before(paper, view) { flames(paper, view, false); },
    // A breath of wind crosses the table from the left, and then they are lit again.
    act() {
      if (still || plan.length) return;
      wind = 1;
      play("breath");
      lamps.forEach((lamp, i) => plan.push({ at: time + 0.08 + 0.16 * (1 + Math.sin(between(i) - turned)), lamp: i, burning: false }));
      lightAll(BREATH, true);
    },
    // A hand that passes a flame makes it lean.
    touch({ x, y }) {
      if (still) return;
      for (const lamp of lamps) if (lamp.spot) lamp.stir = clamp(lamp.stir + (x - (hand ?? x)) * 0.02 * clamp(1 - Math.hypot(lamp.spot.x - x, lamp.spot.y - y) / 80), -0.8, 0.8);
      hand = x;
    },
  };
}
