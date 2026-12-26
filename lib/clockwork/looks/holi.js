import { hiss } from "../../sound.js";
import { clamp } from "../math.js";

// Holi: every card has an enamel of its own, on a table of dark teal, and powder is thrown whenever another one comes forward.

// The powder of each card, a brighter relative of its enamel.
const POWDER = ["#ff3d9e", "#ff8a1f", "#4f8bff", "#ff4a52", "#36d078", "#a35cff", "#ffc226", "#1fd3cf", "#ff5fb8", "#62d94a", "#c04dff", "#18c4b4"];

export const paint = {
  // The enamel of the twelve cards, in the order they stand in.
  enamel: `
const vec3 COLOURS[12] = vec3[12](
  vec3(.430, .035, .230), vec3(.520, .175, .022), vec3(.050, .105, .430), vec3(.470, .035, .070),
  vec3(.020, .260, .120), vec3(.255, .060, .420), vec3(.500, .290, .025), vec3(.012, .285, .310),
  vec3(.500, .060, .255), vec3(.085, .270, .055), vec3(.210, .050, .370), vec3(.010, .240, .235)
);
vec3 enamel(float tone, int who, float other) {
  vec3 own = who < 12 ? COLOURS[who] : vec3(.014, .165, .172);
  if (who == 12 && other > 0.) own = COLOURS[int(other * 13. + .5) - 1] * .82;
  vec3 low = mix(own * .20, own, smoothstep(0., .28, tone));
  return mix(low, mix(own, vec3(1., .93, .88), .62), smoothstep(.27, 1., tone));
}`,

  // Warm shade in the gold, because the site's own is shaded with green.
  gold: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c += vec3(.051, -.012, -.070) * k;
  return mix(c, vec3(dot(c, vec3(.42, .46, .12))) * vec3(1.22, .97, .66), .8 * smoothstep(.62, .0, tone));
}`,

  // Mangoes, as they are printed on cloth, in the colours of the cards, inside a string of beads.
  inlay: `
float line(float d, float width) {
  float soft = fwidth(d), w = max(width, soft * .45);
  return 1. - smoothstep(w, w + soft, abs(d));
}
// A drop with a bent tip: how far a place is outside it.
float mango(vec2 q, float from, float to, float wide, float bend) {
  float s = clamp((q.y - from) / (to - from), .001, .999), h = wide * 2.3 * pow(s, .5) * pow(1. - s, .85);
  q.x -= bend * s * s * s;
  float slope = min(h * (.5 / s - .85 / (1. - s)) / (to - from), 2.), off = q.y - clamp(q.y, from, to), side = abs(q.x) - h;
  return (off == 0. ? side : length(vec2(max(side, 0.), off))) / sqrt(1. + slope * slope);
}
vec3 inlay(vec2 p) {
  float r = length(p), turn = atan(p.x, p.y) / (2. * PI);
  vec2 slot = slots(p);
  float share = fract(turn * 12.) - .5, a = share * PI / 6., own = mod(floor(turn * 12.), 12.);
  vec2 q = r * vec2(sin(a), cos(a));
  float gold = max(max(ringAt(r, 9.13, .038), ringAt(r, 5.42, .03)), ringAt(r, 5.26, .012)), tint = 0.;
  float big = mango(q, 5.75, 8.72, 1.02, .85), middle = mango(q, 5.95, 8.05, .62, .62), small = mango(q, 6.15, 7.35, .26, .30);
  // Beads between its two outlines, and a flower bud in the middle.
  float bead = abs(fract(q.y * 3.4) - .5) / 3.4, on = step(big, 0.);
  float inside = max(max(line(big + .11, .012), line(middle, .022)), max(within(length(vec2(big + .235, bead)), .045), line(small - .10, .012) * step(middle, 0.)));
  if (small < 0.) inside = .95;
  gold = max(gold, max(line(big, .036) * step(abs(share), .47), on * inside));
  tint = on * (own + 1.) / 13.;
  // Rays round the middle, which shows between the cards.
  float ray = abs(fract(turn * 48. + .5) - .5) / 48. * 2. * PI * r;
  gold = max(gold, within(ray, .02) * step(3., r) * step(r, 4.9));
  gold = max(gold, within(length(vec2(ray, r - 5.06)), .05));
  float string_ = (fract(turn * 96.) - .5) / 96. * 2. * PI * r;
  gold = max(gold, within(length(vec2(string_, r - 8.94)), .055));
  return vec3(max(gold * 1.9 * (1. - slot.y), slot.x), slot.y, tint);
}`,
};

export const sounds = {
  // Two handfuls, one just after the other.
  powder(p, at) {
    hiss(p, at, { from: 380, to: 1500, long: 0.6, loud: 0.21, sharp: 0.6, swell: 0.13 });
    hiss(p, at + 0.16, { from: 1900, to: 420, long: 0.9, loud: 0.11, sharp: 0.6, swell: 0.22 });
  },
};

const SHAPES = ["one", "two", "three"].map((name) => `/editions/holi/cloud-${name}.avif`);
const LEFT = ["#ff3d9e", "#1fd3cf", "#a35cff"], RIGHT = ["#ffb01e", "#36d078", "#ff5a3c"];
const DUSTY = 6; // seconds that the powder stays on the table

const random = (low, high) => low + Math.random() * (high - low);
const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };

// A box with soft edges, to wipe powder away from behind the words.
function drawWipe() {
  const sheet = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), ctx = sheet.getContext("2d");
  // Soft from left to right, and then from top to bottom.
  for (const [how, x, y] of [["source-over", 64, 0], ["destination-in", 0, 64]]) {
    const fade = ctx.createLinearGradient(0, 0, x, y);
    for (const [at, solid] of [[0, 0], [0.07, 0.16], [0.16, 0.7], [0.24, 1], [0.76, 1], [0.84, 0.7], [0.93, 0.16], [1, 0]]) fade.addColorStop(at, `rgb(0 0 0 / ${solid})`);
    ctx.globalCompositeOperation = how;
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
  }
  return sheet;
}

export function live({ still, small, play }) {
  const clouds = SHAPES.map((src) => Object.assign(new Image(), { src })), dyed = new Map(), wipe = drawWipe();
  // A few grains that hang in the air when nothing happens.
  const idle = Array.from({ length: small ? 26 : 60 }, (_, i) => ({ x: random(-2.9, 2.9), y: random(-1.5, 0.5), size: random(0.7, 1.7), beat: random(0, 6), pace: random(0.2, 0.7), colour: ["#ff5fb0", "#2fd6d2", "#ffb640"][i % 3] }));
  let puffs = [], grains = [], dust = null, time = 0, turned = 0, place = null, pinches = 0;

  // One of the clouds in a colour. They are grey as they come, and are dyed once for each colour, some of them paler.
  function dye(shape, colour, pale = false) {
    const key = `${shape}${colour}${pale}`, image = clouds[shape];
    if (dyed.has(key)) return dyed.get(key);
    if (!image.complete || !image.naturalWidth) return null;
    const sheet = Object.assign(document.createElement("canvas"), { width: 320, height: Math.round((320 * image.naturalHeight) / image.naturalWidth) }), ctx = sheet.getContext("2d");
    const lay = (how) => { ctx.globalCompositeOperation = how; ctx.drawImage(image, 0, 0, sheet.width, sheet.height); };
    lay("copy");
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = pale ? 0.74 : 1;
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.globalAlpha = 1;
    lay("destination-in");
    if (dyed.size > 40) dyed.clear();
    dyed.set(key, sheet);
    return sheet;
  }

  // Throws a handful, from a place measured in cards from the middle of the front one. `near` is on this side of the cards.
  function toss({ x, y, towards, spread, force, colour, wait = 0, many = 5, size = 1, near = false }) {
    for (let i = 0; i < many; i += 1) {
      const angle = towards + spread * ((i + 0.5) / many - 0.5) * 2 + random(-0.1, 0.1), speed = force * random(0.7, 1.15);
      puffs.push({ x, y, near, colour, pale: i % 2 === 1, shape: i % SHAPES.length, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: -wait - i * 0.035, life: random(2.2, 3.3), from: 0.2 * size, to: random(0.95, 1.5) * size, turn: random(-0.7, 0.7), spin: random(-0.25, 0.25), flip: i % 2 ? -1 : 1 });
    }
    for (let i = 0; i < (small ? 24 : 42); i += 1) {
      const angle = towards + random(-1.25, 1.25) * spread, speed = force * random(0.8, 2.3);
      grains.push({ x: x + random(-0.06, 0.06), y: y + random(-0.06, 0.06), near, colour, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: -wait - random(0, 0.12), life: random(1, 2.6), size: random(0.7, 1.7) });
    }
  }

  function drawPuffs(paper, { x, y, width }, near) {
    for (const puff of puffs) {
      const { age, life } = puff, image = puff.near === near && age > 0 && dye(puff.shape, puff.colour, puff.pale);
      if (!image) continue;
      // Thrown fast, slowed down by the air, and sinking a little in the end.
      const gone = (1 - Math.exp(-2.3 * age)) / 2.3, size = (puff.from + (puff.to - puff.from) * (1 - Math.exp(-2 * age))) * width;
      paper.globalAlpha = 0.95 * smooth(0, 0.12, age) * (1 - smooth(life * 0.25, life, age));
      paper.save();
      paper.translate(x + (puff.x + puff.vx * gone) * width, y + (puff.y + puff.vy * gone + 0.035 * age * age) * width);
      paper.rotate(puff.turn + puff.spin * age);
      paper.scale(puff.flip, 1);
      paper.drawImage(image, -size / 2, -size * 0.4, size, (size * image.height) / image.width);
      paper.restore();
    }
  }
  function drawGrains(paper, { x, y, width }, near) {
    for (const { x: across, y: down, vx, vy, age, life, size, colour, near: here } of grains) {
      if (age <= 0 || here !== near) continue;
      const gone = (1 - Math.exp(-2.6 * age)) / 2.6;
      paper.globalAlpha = 0.9 * (1 - smooth(life * 0.4, life, age));
      paper.fillStyle = colour;
      paper.fillRect(x + (across + vx * gone) * width, y + (down + vy * gone + 0.10 * age * age) * width, size, size);
    }
  }

  // What has come down lies on the table in front of the cards for a while, and turns with it.
  function drawDust(paper, view) {
    if (!dust) return;
    const there = smooth(0.7, 1.9, dust.age) * (1 - smooth(DUSTY - 1.8, DUSTY, dust.age));
    for (const { angle, far, wide, colour, shape, flip } of dust.patches) {
      const image = dye(shape, colour), at = angle - (turned - dust.turn);
      if (!image || Math.cos(at) < 0.25) continue;
      const spot = view.at([Math.sin(at) * far, 0.02, Math.cos(at) * far]), size = wide * spot.scale;
      paper.globalAlpha = 0.62 * there;
      paper.save();
      paper.translate(spot.x, spot.y);
      paper.scale(flip, 0.27);
      paper.drawImage(image, -size / 2, -size / 2, size, size);
      paper.restore();
    }
    paper.globalAlpha = 1;
  }

  // Takes the powder away again from wherever there is something to read.
  function clear(paper, boxes) {
    paper.globalCompositeOperation = "destination-out";
    paper.globalAlpha = 0.94;
    for (const [left, top, right, bottom] of boxes) {
      const across = (right - left) * 0.16 + 14, down = (bottom - top) * 0.16 + 12;
      paper.drawImage(wipe, left - across, top - down, right - left + 2 * across, bottom - top + 2 * down);
    }
    paper.globalCompositeOperation = "source-over";
    paper.globalAlpha = 1;
  }
  // Where the names are on the cards that face the reader.
  const names = (view) => view.cards.filter(({ corners: [left, right] }) => left.x < right.x).map(({ corners: [left, right, above, over] }) => {
    const up = (share) => [left.y + (over.y - left.y) * share, right.y + (above.y - right.y) * share], inset = (right.x - left.x) * 0.08;
    return [left.x + inset, Math.min(...up(0.2)), right.x - inset, Math.max(...up(0.06))];
  });

  return {
    step(seconds, { turn, spin }) {
      turned = turn;
      if (still) return "";
      time += seconds;
      for (const each of [...puffs, ...grains]) each.age += seconds;
      puffs = puffs.filter(({ age, life }) => age < life);
      grains = grains.filter(({ age, life }) => age < life);
      // The wind of a turning table blows the powder off it.
      if (dust) dust.age += seconds * (1 + 3 * Math.abs(spin));
      if (dust?.age > DUSTY) dust = null;
      return "air";
    },

    behind(paper, view) {
      const { card, band, quiet } = view;
      for (const { x, y, size, beat, pace, colour } of idle) {
        paper.globalAlpha = 0.15 + 0.4 * (0.5 + 0.5 * Math.sin(time * pace + beat));
        paper.fillStyle = colour;
        paper.fillRect(card.x + (x + 0.07 * Math.sin(time * pace * 0.6 + beat)) * card.width, card.y + (y + 0.09 * Math.sin(time * pace * 0.4 + beat * 2)) * card.width, size, size);
      }
      drawPuffs(paper, card, false);
      drawGrains(paper, card, false);
      // With room for the links right under the words, and thinning out towards the menu.
      clear(paper, [...quiet.map(([left, top, right, bottom]) => [left, top, right, bottom + 72]), [band.x, band.y - 60, band.x + band.width, band.y + 12]]);
    },

    before(paper, view) {
      place = view.card;
      drawDust(paper, view);
      if (!puffs.some(({ near }) => near) && !grains.some(({ near }) => near)) return;
      drawPuffs(paper, view.card, true);
      drawGrains(paper, view.card, true);
      // The canvas ends beside the words, and the powder has to thin out before that.
      clear(paper, [...view.quiet, ...names(view), ...(small ? [] : [[-60, 0, 40, view.height]])]);
    },

    act() {
      if (still || dust?.age < 1) return;
      play("powder");
      // From both sides: two handfuls behind the cards and two in front of them.
      const edge = small ? 1.45 : 1.8;
      for (const [side, colours] of [[-1, LEFT], [1, RIGHT]]) for (const [i, colour] of [...colours, colours[0]].entries()) {
        const near = i > 1, up = i % 2;
        toss({ near, colour, wait: 0.12 * i + (side > 0 ? 0.06 : 0), x: side * edge, y: (near ? 0.62 : 0) - 0.3 * up, towards: -Math.PI / 2 - side * (0.30 + 0.42 * up), spread: 0.42, force: near ? 2.1 : 3, size: near ? 0.95 : 1.35, many: small || near ? 4 : 5 });
      }
      dust = { age: 0, turn: turned, patches: [-0.92, -0.66, -0.40, 0.40, 0.66, 0.92].map((angle, i) => ({ angle, far: random(7.9, 8.5), wide: random(1.7, 2.5), colour: (i < 3 ? LEFT : RIGHT)[i % 3], shape: i % 3, flip: i % 2 ? 1 : -1 })) };
    },

    // A pinch of it goes up wherever someone touches the top of the table.
    touch({ type, x, y, place: spot }) {
      if (still || type !== "press" || !spot || !place) return;
      toss({ near: true, x: (x - place.x) / place.width, y: (y - place.y) / place.width, towards: -Math.PI / 2, spread: 0.6, force: 0.9, size: 0.42, many: 3, colour: POWDER[(pinches += 5) % POWDER.length] });
    },

    // A burst from behind the cards, in the colour of the one that comes forward.
    turned(index) {
      if (still) return;
      for (const side of [-1, 0, 1]) toss({ x: side * 0.9, y: -0.4, towards: -Math.PI / 2 + side * 0.7, spread: 0.42, force: side ? 2.4 : 1.7, size: 1.15, colour: POWDER[index], many: 3 });
    },
  };
}
