import { chime } from "../../sound.js";
import { clamp } from "../math.js";

// Eid: emerald enamel under a new moon. Two pierced brass lanterns hang beside the table and throw a pattern of stars.
export const paint = {
  uniforms: `
uniform float uShine, uSwing;`, // how strongly the lanterns shine, and how far their light has moved

  // Eight-pointed stars and the crosses between them, smaller towards the middle, with the cards' slots along their edges.
  inlay: `
float line(float d, float width) {
  float soft = fwidth(d), w = max(width, soft * .45);
  return 1. - smoothstep(w, w + soft, abs(d));
}
vec3 inlay(vec2 p) {
  float r = length(p), size = r * PI / 12.;
  vec2 slot = slots(p), q = vec2(atan(p.x, p.y), log(r / 9.13)) * 12. / PI, c = abs(fract(q) - .5);
  // Each star is made of two squares, one of them standing on its corner.
  float flat_ = (max(c.x, c.y) - .3536) * size, corner = ((c.x + c.y) * .7071 - .3536) * size, star = min(flat_, corner);
  float gold = line(star, .034), often = smoothstep(.22, .10, fwidth(q.y));
  gold = max(gold, .8 * max(line(flat_, .014) * step(corner, 0.), line(corner, .014) * step(flat_, 0.)));
  gold = max(gold, line(star + .085 * size, .010) * .8);
  float heart = min(max(c.x, c.y), (c.x + c.y) * .7071) * size - .115 * size;
  if (heart < 0.) gold = c.x > c.y ? .95 : .55;
  float cross_ = (1. - c.x - c.y - .10) * size;
  gold = max(gold, line(cross_, .014));
  float inside = step(r, 9.13) * step(1.1, r);
  gold = max(gold * often * inside, max(ringAt(r, 9.13, .04), ringAt(r, 1.1, .03)));
  return vec3(max(gold * 1.6 * (1. - slot.y), slot.x), slot.y, star > 0. ? inside : .25 * inside);
}`,

  // Light through the holes of a lantern: stars that grow with their distance from it, turned by `swing`.
  glow: `
float pierced(vec3 place, vec3 normal, vec3 lantern, float swing) {
  vec3 to = lantern - place;
  float far = length(to);
  vec2 down = to.xz / max(to.y, .5), q = vec2(atan(down.x, down.y) + swing, log(length(down) + .02)) * 34. / (2. * PI);
  q.x += .5 * floor(q.y);
  vec2 c = abs(fract(q) - .5);
  float star = min(max(c.x, c.y), (c.x + c.y) * .7071);
  return smoothstep(.35, .24, star) * (.25 + .75 * max(dot(normal, to) / far, 0.)) * smoothstep(21., 7., far);
}
float glow(vec3 place, vec3 normal, int who) {
  if (uShine <= 0.) return 0.;
  float left = pierced(place, normal, vec3(-8.6, 8., 11.), uSwing) * smoothstep(3.4, -2.2, place.x);
  float right = pierced(place, normal, vec3(8.6, 8., 11.), -uSwing) * smoothstep(-3.4, 2.2, place.x);
  // Never quite nothing, because the light also darkens what it doesn't reach.
  return max(uShine * (left + right), .004);
}`,

  light: `
vec3 light(vec3 colour, float glow, float tone) {
  vec3 lit = 1. - (1. - colour * (1. + .3 * glow)) * (1. - vec3(1., .63, .19) * glow * (.09 + .88 * tone));
  return lit * (1. - .16 * uShine * (1. - glow));
}`,

  enamel: `
vec3 enamel(float tone, int who, float other) {
  vec3 low = mix(vec3(.003, .034, .025), vec3(.012, .175, .122), smoothstep(0., .28, tone));
  low = mix(low, mix(vec3(.004, .050, .040), vec3(.016, .275, .200), smoothstep(0., .28, tone)), other);
  return mix(low, vec3(.42, .80, .63), smoothstep(.27, 1., tone));
}`,
};

export const back = "/editions/eid/back.svg";

export const sounds = {
  lantern(p, at) { chime(p, at, 392, 0.08); chime(p, at + 0.42, 523.25, 0.055); chime(p, at + 0.95, 659.25, 0.035); },
};

const RESTING = 0.36; // how strongly the lanterns shine when nothing happens
const LONG = 3.4;     // seconds until they rest again
const OFTEN = 12;     // stars in each ring of a lantern's light on the wall

const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };
const square = (size) => { const sheet = Object.assign(document.createElement("canvas"), { width: size, height: size }); return [sheet, sheet.getContext("2d")]; };

// A soft light, drawn once and then stamped.
function drawLight(stops) {
  const [sheet, ctx] = square(128), light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, colour] of stops) light.addColorStop(at, colour);
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 128, 128);
  return sheet;
}

// The stars on the wall behind a lantern: rings of them, larger and fainter the further out they are, with soft edges.
function drawStars() {
  const [sheet, ctx] = square(512), turn = Math.PI * 2, wide = turn / OFTEN;
  ctx.translate(256, 256);
  ctx.fillStyle = "#ffb650";
  for (let ring = 0; ring < 6; ring += 1) {
    const far = 208 * Math.exp((ring - 5) * wide);
    ctx.globalAlpha = 0.34 * smooth(-1, 1, ring) * (1 - 0.9 * smooth(0, 5.2, ring));
    for (let i = 0; i < OFTEN; i += 1) for (let size = 0.31; size > 0.2; size -= 0.025) {
      ctx.save();
      ctx.rotate((i + (ring % 2) / 2) * wide);
      ctx.translate(far, 0);
      ctx.beginPath();
      for (let k = 0; k < 16; k += 1) { const reach = far * wide * size * (k % 2 ? 1.0824 : 1.4142), angle = (k / 16) * turn; ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach); }
      ctx.fill();
      ctx.restore();
    }
  }
  return sheet;
}

// The lantern on its chain, drawn once for each size it is shown at. It hangs from the middle of the top edge, or from
// somewhere in the dark if its chain is `faded`.
function hang(picture, high, chain, faded, ratio) {
  const wide = high / 2, sheet = Object.assign(document.createElement("canvas"), { width: Math.ceil(wide * ratio), height: Math.ceil((chain + high) * ratio) }), paper = sheet.getContext("2d");
  paper.scale(ratio, ratio);
  const link = high * 0.034;
  for (let y = chain + link, i = 0; y > -link; y -= link * 1.45, i += 1) {
    paper.globalAlpha = faded ? clamp(y / chain) : 1;
    paper.beginPath();
    paper.ellipse(wide / 2, y, link * (i % 2 ? 0.16 : 0.46), link * 0.92, 0, 0, Math.PI * 2);
    paper.lineWidth = link * 0.34;
    paper.strokeStyle = i % 2 ? "#e3c78f" : "#a98a55";
    paper.stroke();
  }
  paper.globalAlpha = 1;
  paper.drawImage(picture, 0, chain, wide, high);
  return sheet;
}

// A box with soft edges, to take light away from behind the words.
function drawWipe() {
  const [sheet, ctx] = square(64);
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

export function live({ still, play }) {
  const wipe = drawWipe(), stars = drawStars(), picture = Object.assign(new Image(), { src: "/editions/eid/lantern.svg" });
  const halo = drawLight([[0, "#ffb3478c"], [0.3, "#ffa03a52"], [0.62, "#ff8f2e1a"], [1, "#ff8a2800"]]), core = drawLight([[0, "#fff3cc"], [0.35, "#ffd884"], [0.7, "#ffab45e0"], [1, "#ff8a2800"]]);
  let sheet = null, size = "", hung = 0;
  let shine = still ? RESTING : 0, since = Infinity, time = 0, sway = 0;

  // How far a lantern has swung to the side, in radians. The second one is a little behind the first.
  const swung = (late) => (since < LONG + 2 ? 0.11 * Math.exp(-since / 1.7) * Math.sin(Math.max(0, since - late) * 3.3) : 0) + 0.006 * Math.sin(time * 0.55 + late * 9);

  return {
    step(seconds) {
      // Whoever asked for less motion gets one picture, as soon as the lanterns are there.
      if (still) return picture.complete ? "" : 200;
      time += seconds;
      since += seconds;
      const wanted = since < 1.4 ? 1 : RESTING, before = shine;
      shine += (wanted - shine) * (1 - Math.exp(-seconds * (wanted > shine ? 4 : 2.1)));
      if (since > LONG && Math.abs(wanted - shine) < 0.01) shine = wanted;
      // The pattern on the table goes with the lanterns while they are bright, and comes to rest with them.
      const awake = since < LONG;
      sway = awake ? 3.4 * swung(0) * smooth(LONG, LONG - 1, since) : 0;
      return awake || shine !== before ? "table" : "air";
    },

    values: () => ({ uShine: shine, uSwing: sway }),

    behind(paper, view) {
      const { card, band, quiet } = view, above = card.x < band.x + band.width * 0.55; // are the words above the table?
      const high = card.width * (above ? 0.72 : 0.8), top = card.y - card.width * (above ? 1.5 : 1.66), ratio = Math.min(2, devicePixelRatio);
      const chain = Math.min(top - band.y, above ? high * 0.4 : Infinity), out = Math.min(card.width * 1.7, band.x + band.width - card.x - high * 0.3);
      if (picture.complete && picture.naturalWidth && size !== `${high}/${chain}/${ratio}`) {
        size = `${high}/${chain}/${ratio}`;
        if (!sheet) hung = time;
        sheet = hang(picture, high, chain, above, ratio);
      }
      if (!sheet) return;
      const there = still ? 1 : smooth(0, 1, time - hung), middle = chain + high * 0.53; // they come out of the dark
      const pair = [-1, 1].map((side) => {
        const angle = swung(side < 0 ? 0 : 0.12), x = card.x + side * out, y = top - chain;
        return { side, angle, x, y, light: [x - Math.sin(angle) * middle, y + Math.cos(angle) * middle] };
      });
      // Draws a picture round a place, that far to each side.
      const put = (image, [x, y], across, down, solid) => { paper.globalAlpha = solid * there; paper.drawImage(image, x - across, y - down, across * 2, down * 2); };

      // Their stars on the wall turn slowly, but not behind the words, and thin out towards the menu.
      for (const { side, angle, light } of pair) {
        paper.save();
        paper.translate(...light);
        paper.rotate(side * (time * 0.035 + 4 * angle));
        put(stars, [0, 0], high * 1.75, high * 1.75, 0.06 + 0.40 * shine);
        paper.restore();
      }
      paper.globalCompositeOperation = "destination-out";
      for (const [left, over, right, under] of quiet) if (left < card.x - card.width) put(wipe, [(left + right) / 2, (over + under) / 2], (right - left) / 2 + 60, (under - over) / 2 + 30, 0.8);
      put(wipe, [band.x + band.width / 2, band.y - 24], band.width * 0.7, 58, 1);
      paper.globalCompositeOperation = "source-over";

      for (const { angle, x, y, light } of pair) {
        put(halo, light, high * 1.15, high * 1.15, 0.12 + 0.88 * shine);
        put(core, light, high * 0.23, high * 0.40, 0.70 + 0.30 * shine);
        paper.save();
        paper.translate(x, y);
        paper.rotate(angle);
        paper.globalAlpha = there;
        paper.drawImage(sheet, -high / 4, 0, high / 2, chain + high);
        paper.restore();
        put(core, light, high * 0.30, high * 0.38, 0.40 * smooth(RESTING, 1, shine));
      }
      paper.globalAlpha = 1;
    },

    act() {
      if (still || since < 1) return;
      since = 0;
      play("lantern");
    },
  };
}
