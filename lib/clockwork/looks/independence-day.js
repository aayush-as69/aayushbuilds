import { hiss, note, vary } from "../../sound.js";
import { clamp, mix, point, turnY } from "../math.js";
import { cardAt, COUNT, footAt, TALL, WIDE } from "../objects/cards.js";

// Independence Day: sunrise over an old town, with paper kites above its roofs. The sun stands low behind the table, at the
// right, and shines along its gold. The button sends up more kites, and lets a band of sunlight pass over everything.
export const paint = {
  uniforms: "uniform float uSweep; // where the band of sunlight is, from left to right",
  rim: ".18", // the sky behind it is bright

  inlay: `
vec3 inlay(vec2 p) {
  vec2 slot = slots(p);
  float r = length(p), turn = atan(p.x, p.y) / (2. * PI);
  float gold = max(slot.x, max(ringAt(r, 9.14, .035), ringAt(r, 8.36, .016)));
  gold = max(gold, max(ringAt(r, 5.55, .035), ringAt(r, 5.35, .014)));
  // Small kites round the edge, half of each one brass, on a string that goes from one to the next.
  float place = fract(turn * 48.) - .5, across = place / 48. * 2. * PI * r, along = r - 8.76;
  float kite = abs(across) / .23 + abs(along) / .29;
  gold = max(gold, within(kite, .94) * max(step(0., across), step(.68, kite)));
  gold = max(gold, ringAt(r + .05 * cos(place * 2. * PI), 8.76, .013) * step(1., kite));
  // Rays between the cards, as wide as a finger at the edge.
  float ray = abs(fract(turn * 12.) - .5) / 12. * 2. * PI * r;
  gold = max(gold, .8 * within(ray, .012 + .012 * (r - 5.6)) * step(5.6, r) * step(r, 8.1));
  return vec3(gold * 1.5, slot.y, 0.);
}`,

  glow: `
// The low sun: a long gleam on the top of the table, and light on every edge that is turned towards it.
float glow(vec3 place, vec3 normal, int who) {
  float band = exp(-pow((place.x * .92 + place.y * .38 - place.z * .1 - uSweep) / 1.7, 2.));
  if (who != 12) {
    float edge = pow(max(dot(normal, vec3(.80, .42, -.43)), 0.), 1.6) * smoothstep(-12., 7., place.x);
    return clamp(edge + band * (.40 + .45 * max(normal.y, 0.)), 0., 1.);
  }
  // The enamel isn't perfectly even, so the gleam falls apart into streaks.
  vec2 rough = vec2(noise(place.xz * vec2(4.6, 1.1)), noise(place.xz * vec2(8., 1.7) + 7.)) - .5;
  vec3 up = reflect(normalize(place - vec3(0, 6.6, 28.3)), normalize(vec3(rough.x * .11, 1., rough.y * .07)));
  float towards = max(dot(up, vec3(.31, .16, -.937)), 0.);
  return clamp(.5 * pow(towards, 14.) + .9 * pow(towards, 120.) + .65 * band, 0., 1.);
}`,

  enamel: `
vec3 enamel(float tone, int who, float other) {
  vec3 low = mix(vec3(.012, .046, .034), vec3(.046, .176, .130), smoothstep(0., .28, tone));
  return mix(low, vec3(.50, .64, .44), smoothstep(.26, 1., tone));
}`,

  // Warmer than elsewhere on the site, also where it is in the shade.
  gold: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c += vec3(.051, -.012, -.075) * k;
  return mix(c, vec3(dot(c, vec3(.42, .46, .12))) * vec3(1.26, .95, .58), .8 * (1. - smoothstep(.04, .72, tone))) * vec3(1.05, .985, .88);
}`,

  light: `
// Gold blazes in the sun, and the green enamel only warms up.
vec3 light(vec3 colour, float glow, float tone) {
  float metal = smoothstep(.12, .36, colour.r);
  vec3 blaze = colour * vec3(1.42, 1.16, .80) + vec3(.24, .105, .010), warm = colour + vec3(1.02, .51, .13) * (.27 + .9 * tone);
  return mix(colour, mix(warm, blaze / (1. + .14 * blaze * blaze), metal), glow);
}`,
};

export const back = "/editions/independence-day/back.svg";

// Wind that comes and goes: the noise runs round, and its strength follows a list of [seconds, loudness].
function blow({ context, out, noise }, at, path) {
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), level = context.createGain();
  Object.assign(source, { buffer: noise, loop: true });
  source.playbackRate.value = 0.7;
  filter.type = "bandpass";
  filter.frequency.value = 520;
  filter.Q.value = 0.7;
  level.gain.setValueAtTime(0.0001, at);
  path.forEach(([after, loud]) => level.gain.linearRampToValueAtTime(loud, at + after));
  source.connect(filter).connect(level).connect(out);
  source.start(at);
  source.stop(at + path.at(-1)[0]);
}

export const sounds = {
  // Paper that flutters as the kites go up, one after another, in a soft wind, and the light on the brass.
  kites(p, at) {
    blow(p, at, [[0.9, 0.11], [1.7, 0.05], [2.5, 0.12], [3.3, 0.04], [4.6, 0.0001]]);
    for (let kite = 0; kite < 5; kite += 1) {
      const start = at + 0.1 + kite * 0.34, pitch = vary(1500, 0.25);
      for (let i = 0; i < 16; i += 1) hiss(p, start + i * vary(0.052, 0.18), { from: pitch * 1.25, to: pitch * 0.8, long: 0.045, loud: 0.2 * Math.sin((Math.PI * (i + 1)) / 17), sharp: 1.1, swell: 0.012 });
    }
    [784, 1046.5, 1318.5].forEach((pitch, i) => note(p, at + 0.9 + i * 0.16, { from: pitch, long: 1.4, loud: 0.03, swell: 0.12 }));
  },
};

// Plain paper kites: the colour towards the sun, the one away from it, and the pattern that is stuck on.
const KITES = [
  ["#f79c31", "#d8731f", "#74234a", "window"], ["#e25a76", "#b23655", "#ffe0a2", "chevron"], ["#fff1d4", "#e8cb9a", "#c9506a", "wings"], ["#2f9da3", "#1d727f", "#ffd57c", "foot"],
  ["#f8c94f", "#d99b2c", "#5c2c72", "window"], ["#8f5cb3", "#683c8a", "#ffc766", "wings"], ["#48a268", "#2b744a", "#f8cf6a", "chevron"],
];
const PATTERNS = {
  window: [[[0, -0.46], [0.42, -0.04], [0, 0.42], [-0.42, -0.04]]],
  chevron: [[[-0.66, -0.39], [0, 0.24], [0.66, -0.39], [0.47, -0.565], [0, -0.12], [-0.47, -0.565]]],
  wings: [[[1, -0.08], [0.56, -0.485], [0.56, 0.395]], [[-1, -0.08], [-0.56, -0.485], [-0.56, 0.395]]],
  foot: [[[0, 1], [0.5, 0.46], [0, -0.02], [-0.5, 0.46]]],
};
// Where kites like to be, in card widths from the middle of the front card, when the words are beside the table and when they are
// above it. A place without a height is halfway between the headline and the top. The first ones are up already, and the button
// fills five others, as far as there is sky and nothing to read or press. The roofs are behind the table.
const SKY = {
  beside: { up: 3, places: [[1.72, -1.08], [-1.32, -1.3], [-3.3], [2.6, -0.5], [-4.9, -0.55], [0.3, -1.24], [-2.44], [1.04, -1.33], [-0.52, -1.15], [-4.12], [0.7, -1.06], [-0.94, -1.05], [-1.72, -1]], roofs: 0.5 },
  above: { up: 2, places: [[-0.66, -1.09], [0.32, -1.08], [1.2, -1.5], [-1.2, -1.1], [-0.17, -1.12], [0.8, -1.1], [1.88, -0.8], [-1.95, -0.95]], roofs: -0.35 },
};
const SWEEP = 2.8;         // seconds that the band of sunlight takes
const REACH = [0.4, 0.22]; // how far a kite and its fin get from its place while it dances, to the side and down, in card widths
const random = (low, high) => low + Math.random() * (high - low);
const ease = (t) => { const s = clamp(t); return s * s * (3 - 2 * s); };

// Draws something small once, so that it can be stamped from then on.
function stamp(width, height, draw) {
  const sheet = Object.assign(document.createElement("canvas"), { width, height });
  draw(sheet.getContext("2d"));
  return sheet;
}

const drawKite = ([paper, shade, mark, pattern]) => stamp(150, 180, (ctx) => {
  ctx.translate(75, 76);
  ctx.scale(66, 66);
  const cut = (corners, colour) => { ctx.beginPath(); corners.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.fillStyle = colour; ctx.fill(); };
  cut([[0, 0.94], [0.25, 1.36], [-0.25, 1.36]], mark);
  cut([[0, -1], [1, -0.08], [0, 1], [-1, -0.08]], paper);
  PATTERNS[pattern].forEach((corners) => cut(corners, mark));
  // The half that is turned away from the sun, and light through the paper on the other.
  ctx.globalAlpha = 0.5;
  cut([[0, -1], [0, 1], [-1, -0.08]], shade);
  ctx.globalAlpha = 0.2;
  cut([[0, -1], [1, -0.08], [0, 1]], "#fff3c4");
  // Two thin sticks hold it open.
  ctx.globalAlpha = 0.6;
  Object.assign(ctx, { strokeStyle: "#4b2218", lineWidth: 0.04 });
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(0, 1);
  ctx.moveTo(-1, -0.08);
  ctx.quadraticCurveTo(0, -0.88, 1, -0.08);
  ctx.stroke();
});

// A glint of the sun on an edge.
const drawGlint = () => stamp(96, 96, (ctx) => {
  ctx.translate(48, 48);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 46);
  for (const [at, colour] of [[0, "#fff8e0"], [0.08, "#ffeebcd9"], [0.24, "#ffc76a59"], [1, "#ffa94800"]]) halo.addColorStop(at, colour);
  ctx.fillStyle = halo;
  ctx.fillRect(-48, -48, 96, 96);
  ctx.fillStyle = "#fff6d8";
  // Four thin rays.
  for (const [across, down] of [[46, 1.5], [1.5, 40]]) {
    ctx.beginPath();
    ctx.moveTo(-across, 0);
    for (const [x, y] of [[0, -down], [across, 0], [0, down], [-across, 0]]) ctx.quadraticCurveTo(0, 0, x, y);
    ctx.fill();
  }
});

// Everything on the page that is there to be read or pressed. The two buttons under the introduction, which is the second box of
// words, are as large on every screen.
const busy = (quiet, small) => quiet.flatMap((box, i) => (i === 1 ? [box, [box[0], box[3], box[0] + 282, box[3] + (small ? 55 : 64)]] : [box]));

export function live({ still, small, flat, play }) {
  const designs = KITES.map(drawKite), glint = drawGlint();
  let kites = [], free = [], sky = SKY.beside, size = "", edge = 0, made = 0, clock = random(0, 60), wind = 0, wish = 0, stir = 0, since = 99, turn = 0, front = 0, middle = [0, 1], forward = [], lift = [];

  // A new kite, on a roof below the place where it wants to be, or already there. Over the words the string goes off to the
  // left, where whoever holds it can't be seen.
  function send([x, y, hand = x * 0.72 + random(-0.25, 0.25)], { flying = false, delay = 0 }) {
    const from = sky === SKY.beside && x < -1.7 ? [Math.min(x - 2, edge - 0.3), y + 0.12] : [hand, sky.roofs];
    kites.push({
      home: [x, y], from, design: designs[made % designs.length], wide: random(0.21, small ? 0.25 : 0.27), seed: random(0, 60), guest: !flying, age: flying ? 60 : -delay, gone: 0,
      x: flying ? x : from[0], y: flying ? y : from[1], vx: 0, vy: 0, turn: random(-0.25, 0.25), lively: 0,
    });
    made += 1;
  }

  // One step of a kite. It is pulled towards its place, and dances around it for as long as it is lively.
  function fly(kite, seconds) {
    const { home, from, seed } = kite, t = clock + seed;
    kite.age += seconds;
    if (kite.age < 0) return;
    if (kite.gone) {
      // Its string is cut, and the wind takes it: down behind the table, or up when it is over the words.
      kite.gone += seconds;
      kite.vx += (0.75 + 0.3 * wind - kite.vx) * seconds * 1.4;
      kite.vy += ((home[0] < -1.7 ? -0.12 : 0.1) + 0.1 * Math.sin(t * 1.6) - kite.vy) * seconds * 1.4;
      kite.turn += seconds * 0.9;
    } else {
      const climbed = 1 - (1 - clamp(kite.age / 2.6)) ** 2.4;
      kite.lively = clamp(Math.exp(-Math.max(0, kite.age - 1.2) / 1.1) * Math.min(1, kite.age * 1.5) + 0.8 * stir);
      const x = mix(from[0], home[0], climbed) + 0.045 * Math.sin(t * 0.43) + 0.1 * wind + 0.14 * kite.lively * Math.sin(t * 2.3);
      const y = mix(from[1], home[1], climbed) + 0.025 * Math.sin(t * 0.61 + 1) - 0.025 * Math.abs(wind) + 0.035 * kite.lively * Math.sin(t * 3.4);
      kite.vx += ((x - kite.x) * 16 - kite.vx * 6) * seconds;
      kite.vy += ((y - kite.y) * 16 - kite.vy * 6) * seconds;
      const lean = clamp(0.9 * kite.vx + 0.3 * wind + 0.13 * Math.sin(t * 0.52) + 0.35 * clamp(home[0] - from[0], -1, 1), -1.1, 1.1);
      kite.turn += (lean - kite.turn) * (1 - Math.exp(-seconds * 5));
    }
    kite.x += kite.vx * seconds;
    kite.y += kite.vy * seconds;
  }

  // Finds the places with free sky around them, once for each size of the page.
  function findSky({ band, card, quiet, width }) {
    const key = [band.width, card.width].map(Math.round).join(), [aside, down] = REACH.map((reach) => reach * card.width);
    middle = [card.x, width];
    if (key === size) return;
    size = key;
    edge = (band.x - card.x) / card.width;
    sky = matchMedia("(min-width: 1000px)").matches ? SKY.beside : SKY.above;
    const taken = busy(quiet, small), [[, title, right] = [0, band.y, card.x]] = quiet, middling = ((band.y + title) / 2 - card.y) / card.width;
    free = sky.places.map(([across, high = middling]) => [across, high]).filter(([across, high]) => {
      const x = card.x + across * card.width, y = card.y + high * card.width;
      return x > band.x + down && x < band.x + band.width - 0.1 * card.width && y > band.y + 0.15 * card.width && !taken.some(([x0, y0, x1, y1]) => x > x0 - aside && x < x1 + aside && y > y0 - down && y < y1 + down);
    });
    // The first line of the headline is short, and where the words are above the table there is room for a kite at its end.
    const end = (right - card.x) / card.width - 0.17;
    if (sky === SKY.above && band.width > 380) free.unshift([end, (title - card.y) / card.width + 0.2, end + 0.2]);
    kites = [];
    free.slice(0, still ? free.length : sky.up).forEach((place) => send(place, { flying: true }));
  }

  // The band of sunlight, measured across the room. Between two presses of the button it is far away.
  const sweeping = () => since < SWEEP;
  const beam = () => (sweeping() ? mix(-13, 15, ease(since / SWEEP)) : -99);
  const passing = (x, y, z) => Math.exp(-(((x * 0.92 + y * 0.38 - z * 0.1 - beam()) / 1.7) ** 2));

  function draw(paper, kite, card) {
    const at = ([x, y]) => [card.x + x * card.width, card.y + y * card.width], [x, y] = at([kite.x, kite.y]), wide = kite.wide * card.width;
    const shown = Math.min(1, kite.age * 3) * (1 - ease(kite.gone / 2.6));
    if (!kite.gone) {
      // The string hangs in a long curve and is lost in the haze over the roofs.
      const [rx, ry] = at([kite.from[0] + 0.12 * wind, kite.from[1]]), fade = paper.createLinearGradient(x, y, rx, ry);
      for (const [far, solid] of [[0, 0.7], [0.55, 0.34], [1, 0]]) fade.addColorStop(far, `rgb(255 236 204 / ${solid * shown})`);
      Object.assign(paper, { strokeStyle: fade, lineWidth: Math.max(0.8, card.width * 0.0052), globalAlpha: 1 });
      paper.beginPath();
      paper.moveTo(x, y);
      paper.quadraticCurveTo(mix(x, rx, 0.3) + (0.1 * wind + 0.06 * Math.sign(rx - x)) * card.width, mix(y, ry, 0.78), rx, ry);
      paper.stroke();
    }
    paper.save();
    paper.globalAlpha = shown;
    paper.translate(x, y);
    paper.rotate(kite.turn);
    // The paper flutters while it dances.
    paper.scale(1 - 0.1 * kite.lively * Math.sin(clock * 21 + kite.seed) ** 2, 1);
    paper.drawImage(kite.design, -0.568 * wide, -0.576 * wide, 1.136 * wide, 1.364 * wide);
    paper.restore();
  }

  return {
    step(seconds, state) {
      ({ turn, front, forward, lift } = state);
      if (still) return "";
      const before = sweeping();
      clock += seconds;
      since += seconds;
      stir *= Math.exp(-seconds / 1.5);
      wish *= Math.exp(-seconds / 5);
      wind += (wish - wind) * (1 - Math.exp(-seconds * 1.3));
      for (const kite of kites) fly(kite, seconds);
      kites = kites.filter((kite) => kite.gone < 2.6);
      return before && !flat ? "table" : "air";
    },

    values: () => ({ uSweep: beam() }),

    behind(paper, view) {
      findSky(view);
      for (const kite of kites) if (kite.age >= 0) draw(paper, kite, view.card);
    },

    before(paper, view) {
      paper.globalCompositeOperation = "lighter";
      // Where the table is only a picture, the sunlight passes over its cards from here.
      if (flat && sweeping()) for (const { corners } of view.cards) {
        paper.globalAlpha = 0.34 * passing(((corners[0].x + corners[1].x) / 2 - view.card.x) / corners[0].scale, 2.4, 0);
        paper.fillStyle = "#ffb851";
        paper.beginPath();
        corners.forEach(({ x, y }) => paper.lineTo(x, y));
        paper.fill();
      }
      // The sun catches a corner of each card in front now and then, and every one of them as the band passes.
      for (const [step, beat] of [[0, 0.2], [1, 3.1], [2, 5], [11, 1.7]]) {
        const index = (front + step) % COUNT, card = cardAt(footAt(turnY(-turn), index, forward[index]), forward[index], lift?.[index] ?? 0);
        const place = point(card, [WIDE / 2 + 0.01, TALL + 0.01, 0.05]), spot = view.at(place);
        if (view.hidden(spot)) continue;
        const now = 0.5 + 0.5 * Math.sin(clock * 0.7 + beat), strong = Math.min(1, 0.14 + 0.36 * now ** 2 * clamp(0.5 + place[0] / 8) + passing(...place)), wide = view.card.width * (0.13 + 0.17 * strong);
        paper.globalAlpha = strong;
        paper.drawImage(glint, spot.x - wide / 2, spot.y - wide / 2, wide, wide);
      }
    },

    act() {
      if (sweeping()) return;
      play("kites");
      since = 0;
      stir = 1;
      // The ones that the button sent up before are let go, and others take their places.
      for (const kite of kites) if (kite.guest) kite.gone ||= 0.01;
      free.slice(sky.up, sky.up + 5).forEach((place, i) => send(place, { delay: 0.1 + i * 0.3 }));
    },

    // The wind leans the way the pointer goes.
    touch({ x }) { wish = clamp((x - middle[0]) / (middle[1] * 0.5), -1, 1); },
    turned() { stir = Math.max(stir, 0.35); },
  };
}
