import { hiss, note, vary } from "../../sound.js";
import { chain, clamp, move, turnY } from "../math.js";
import { BRASS, ENAMEL } from "../mesh.js";

// Republic Day: royal navy cards on an ivory table, inlaid with a star of 24 rays. The button lets the star turn against the
// table, one click after another, while a light runs round it.
export const paint = {
  rim: ".07", // a darker one would look like an outline on ivory
  uniforms: `
uniform float uStar, uLamps[24]; // how far the star has turned against the table, and the light on each of its rays
uniform float uWave, uShine;     // where the light is on its way round, from the front, and how strong it is`,

  // Each ray is pointed at both ends and has a dark and a light side, like the points of an old compass. There is one on each
  // side of every card, so that none of them lies under a slot.
  inlay: `
vec3 inlay(vec2 p) {
  vec2 slot = slots(p);
  float r = length(p), part = PI / 12., a = atan(p.x, p.y) + uStar;
  float side = mod(a, part) - part / 2., off = sin(side) * r;
  float wide = r < 6. ? .66 * smoothstep(3., 6., r) : .66 * (8.62 - r) / 2.62;
  float ray = within(abs(off), wide) * step(3., r) * step(r, 8.62);
  float edge = within(abs(abs(off) - wide), .018) * step(3.2, r) * step(r, 8.5);
  // More than 1 is brighter brass.
  float lamp = uLamps[int(mod(floor(a / part), 24.))];
  float gold = max(max(slot.x, ringAt(r, 9.12, .03)), max(.8 * edge, 3.4 * lamp * ray));
  float navy = max(ray * (off > 0. ? 1. : .72), max(ringAt(r, 8.86, .05), ringAt(r, 8.72, .016)));
  return vec3(gold, slot.y * .5, max(navy, slot.y));
}`,

  // The light on its way round also falls on the cards. A glow of 1 is kept for the drum, which is ivory and not navy.
  glow: `
float glow(vec3 place, vec3 normal, int who) {
  if (who == 13 && place.y < -1.4 && length(place.xz) < 9.03) return 1.;
  float near = pow(max(0., cos(atan(place.x, place.z) - uWave)), 9.) * uShine;
  return .85 * near * (who < 12 ? smoothstep(4.6, .2, place.y) : who == 12 ? .4 : .7);
}`,

  enamel: `
vec3 ivory(float tone) {
  vec3 c = mix(vec3(.45, .37, .28), vec3(.89, .82, .69), smoothstep(0., .17, tone));
  return mix(c, vec3(1., .98, .93), smoothstep(.14, .5, tone));
}
vec3 navy(float tone) {
  vec3 c = mix(vec3(.016, .028, .082), vec3(.052, .098, .270), smoothstep(0., .28, tone));
  return mix(c, vec3(.60, .69, .92), smoothstep(.27, 1., tone));
}
// Polished stone: dark at the edge, clear inside, with a spot of light on it.
vec3 jewel(float tone, vec3 deep, vec3 clear) {
  vec3 c = mix(deep * .3, deep, smoothstep(0., .22, tone));
  return mix(mix(c, clear, smoothstep(.20, .46, tone)), vec3(1.), smoothstep(.50, .66, tone));
}
vec3 enamel(float tone, int who, float other) {
  if (who == 12) return mix(ivory(tone), navy(tone * 1.5), other);
  if (who == 14) return jewel(tone, vec3(.88, .36, .02), vec3(1., .70, .24));
  if (who == 15) return jewel(tone, vec3(.02, .40, .18), vec3(.32, .80, .48));
  return navy(tone);
}`,

  // The site's gold is shaded with green. On ivory and navy the shade is brown.
  gold: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c += vec3(.051, -.012, -.075) * k;
  c = mix(c, vec3(dot(c, vec3(.42, .46, .12))) * vec3(1.26, .96, .58), .85 * smoothstep(.8, .0, tone));
  return c * vec3(1.06, 1.01, .90);
}`,

  light: `
vec3 light(vec3 colour, float glow, float tone) {
  if (glow > .95) return ivory(tone * .8 + .06);
  return colour * (1. + .5 * glow) + vec3(1., .74, .34) * glow * (.10 + .42 * tone);
}`,
};

// Two polished stones, saffron and green, in brass settings on the side of the table, between one name and the next.
const OVAL = 1.28, SIDES = 36;
function stone(mesh) {
  // Rings of points round the middle, each with its size, its height and which way it faces.
  const rings = (rows) => {
    const placed = rows.map(([r, z, out, up]) => Array.from({ length: SIDES + 1 }, (_, i) => {
      const angle = (i / SIDES) * Math.PI * 2, s = Math.sin(angle), c = Math.cos(angle);
      return mesh.vertex([s * r, c * r * OVAL, z], [s * out, c * out, up]);
    }));
    for (let k = 1; k < placed.length; k += 1) for (let i = 0; i < SIDES; i += 1) mesh.quad(placed[k - 1][i + 1], placed[k - 1][i], placed[k][i], placed[k][i + 1]);
  };
  mesh.use(BRASS);
  rings([[0.31, 0, 1, 0.1], [0.31, 0.05, 1, 0.5], [0.27, 0.09, 0.2, 1], [0.22, 0.05, -0.8, 0.6]]);
  mesh.use(ENAMEL);
  rings(Array.from({ length: 7 }, (_, k) => { const up = (k / 6) * (Math.PI / 2); return [Math.cos(up) * 0.23, 0.05 + Math.sin(up) * 0.14, Math.cos(up), Math.sin(up) * 1.5]; }));
}
export const back = "/editions/republic-day/back.svg";
export const pieces = { stone };
const STONES = [[-0.25, 14], [0.25, 15], [0.75, 14], [-0.75, 15]];
export const parts = (groups, { table }) => STONES.map(([place, who]) => ({ ...groups.stone, model: chain(table, turnY(place * Math.PI), move(0, -0.47, 9.5)), who }));

const RAYS = 24, PART = (Math.PI * 2) / RAYS;
const ROUND = 2.9; // seconds for the star to go round once
// How far it is after a share of that time, slow at both ends, and the other way round.
const along = (t) => t * t * (3 - 2 * t);
const moment = (s) => 0.5 - Math.sin(Math.asin(1 - 2 * s) / 3);

export const sounds = {
  // A soft ratchet, one click for each ray, and the star falling into place.
  wheel(p, at) {
    for (let i = 1; i <= RAYS; i += 1) {
      const start = at + moment(i / RAYS) * ROUND, slow = Math.abs(i / RAYS - 0.5) * 2;
      hiss(p, start, { from: vary(1750, 0.06), long: 0.02, loud: 0.045 + 0.055 * slow, sharp: 3.5 });
      note(p, start, { from: vary(430, 0.03), to: 300, long: 0.035, loud: 0.03 + 0.035 * slow, type: "triangle" });
    }
    note(p, at + ROUND, { from: 190, to: 96, long: 0.16, loud: 0.11 });
  },
};

const wrap = (angle) => angle - Math.PI * 2 * Math.round(angle / (Math.PI * 2));
const random = (low, high) => low + Math.random() * (high - low);

// A bird far away: two bent wings, from tip to tip and back along their lower edge. `beat` runs from -1 to 1.
function drawBird(paper, x, y, size, beat) {
  const tip = size * (0.14 + 0.56 * beat), bend = tip * 0.6 + size * 0.17;
  paper.beginPath();
  paper.moveTo(x - size, y - tip);
  paper.quadraticCurveTo(x - size * 0.45, y - bend, x, y);
  paper.quadraticCurveTo(x + size * 0.45, y - bend, x + size, y - tip);
  paper.quadraticCurveTo(x + size * 0.42, y - tip * 0.4, x, y + size * 0.17);
  paper.quadraticCurveTo(x - size * 0.42, y - tip * 0.4, x - size, y - tip);
  paper.fill();
}

export function live({ still, small, play, flat }) {
  const lamps = new Float32Array(RAYS), birds = [];
  let spin = null, star = 0, wave = 0, shine = 0, hand = null, next = 0;

  // Birds are measured in card widths from the middle of the front card. A few cross the sky now and then.
  function pass() {
    const y = small ? random(-2.5, -2.2) : random(-1.15, -0.95), edge = small ? 1.6 : 3.9;
    for (let i = 0; i < (small ? 5 : 7); i += 1) birds.push({ x: edge + random(0, 0.9), y: y + random(-0.16, 0.2), vx: -random(0.27, 0.31), vy: random(-0.012, 0.006), size: random(0.026, 0.042), beat: random(0, 6), pace: random(7, 9) });
    next = performance.now() + random(60, 80) * 1000;
  }
  // Others were sitting behind the cards, and go up when the wheel starts.
  function rise() {
    for (let i = 0; i < (small ? 9 : 16); i += 1) {
      const way = random(-1, 1);
      birds.push({ x: way * 1.3, y: random(-0.75, -0.5), vx: way * random(0.5, 1) + random(-0.12, 0.12), vy: -random(0.42, 0.85), size: random(0.03, 0.055), beat: random(0, 6), pace: random(13, 17), hasty: true });
    }
  }

  function fly(seconds) {
    for (const bird of birds) {
      if (bird.hasty) { bird.vy *= 1 - 0.35 * seconds; bird.pace += (8 - bird.pace) * 0.5 * seconds; }
      bird.x += bird.vx * seconds;
      bird.y += bird.vy * seconds;
      bird.beat += bird.pace * seconds;
    }
    for (let i = birds.length - 1; i >= 0; i -= 1) if (Math.abs(birds[i].x) > 6.5 || birds[i].y < -4) birds.splice(i, 1);
  }

  return {
    step(seconds, { turn }) {
      if (!still && performance.now() >= next) pass();
      fly(seconds);
      const busy = spin !== null || hand !== null || lamps.some(Boolean);
      if (spin !== null) {
        spin = Math.min(1, spin + seconds / ROUND);
        // It jumps from one ray to the next and rests a moment at each. A picture of the table can't do that.
        const place = along(spin) * RAYS, click = Math.floor(place), rest = place - click;
        star = flat ? 0 : (click + rest ** 3 * (rest * (6 * rest - 15) + 10)) * PART;
        // The light starts at the front and is back there after half that time.
        wave = Math.PI * 2 * along(clamp(spin * 2));
        shine = clamp(spin * 12) * clamp((0.62 - spin) * 8);
        if (spin === 1) { spin = null; star = 0; }
      }
      if (busy) lamps.forEach((was, i) => {
        // How far this ray is from the light, and from a hand on the table. Once it is lit, it stays golden until the star slows down.
        const place = (i + 0.5) * PART - star - turn, near = (angle, wide) => Math.exp(-((wrap(place - angle) / wide) ** 2));
        const wanted = Math.max(shine * near(wave, PART * 1.2), hand ? 0.8 * near(hand.angle, PART * 0.5) : 0), least = spin && spin < 0.72 && was > 0.6 ? 0.64 : 0;
        lamps[i] = wanted > was ? was + (wanted - was) * (1 - Math.exp(-seconds * 40)) : Math.max(least, was * Math.exp(-seconds * 3.4));
        if (lamps[i] < 0.004) lamps[i] = 0;
      });
      if (hand && (hand.left -= seconds) < 0) hand = null;
      if (busy && !flat) return "table";
      if (busy || birds.length) return "air";
      // Nothing moves until the next birds come by.
      return still ? "" : Math.max(1, next - performance.now());
    },
    values: () => ({ uStar: star, uLamps: lamps, uWave: wave, uShine: shine }),

    behind(paper, { card, quiet }) {
      for (const { x, y, size, beat, hasty } of birds) {
        const left = card.x + x * card.width, top = card.y + y * card.width;
        const words = quiet.some(([x0, y0, x1, y1]) => left > x0 && left < x1 && top > y0 && top < y1);
        paper.fillStyle = `rgb(92 66 38 / ${words ? 0.14 : 0.72})`;
        // They beat their wings a few times and then glide.
        drawBird(paper, left, top, size * card.width, Math.sin(beat) * (hasty ? 1 : 0.25 + 0.75 * clamp(Math.sin(beat * 0.17) * 2)));
      }
    },

    // Where the table is only a picture, the light runs over it from here.
    before(paper, view) {
      if (!view.flat || !lamps.some(Boolean)) return;
      paper.fillStyle = "#ffcf73";
      lamps.forEach((light, i) => {
        const middle = (i + 0.5) * PART - view.turn;
        paper.globalAlpha = 0.85 * light;
        paper.beginPath();
        for (const [r, side] of [[3, 0], [6, 0.11], [8.62, 0], [6, -0.11]]) { const { x, y } = view.at([Math.sin(middle + side) * r, 0, Math.cos(middle + side) * r]); paper.lineTo(x, y); }
        paper.fill();
      });
      paper.globalAlpha = 1;
      paper.globalCompositeOperation = "destination-out";
      for (const { corners } of view.cards) { paper.beginPath(); corners.forEach(({ x, y }) => paper.lineTo(x, y)); paper.fill(); }
      paper.globalCompositeOperation = "source-over";
    },

    act() {
      if (still || spin !== null) return;
      spin = 0;
      rise();
      play("wheel");
    },
    // The rays light up under a hand on the table.
    touch({ place }) { hand = place && !still ? { angle: Math.atan2(place[0], place[1]), left: small ? 0.8 : 0.4 } : null; },
  };
}
