import { clockAt, untilMidnight } from "../../../data/editions.js";
import { chime, hiss, note } from "../../sound.js";
import { clamp } from "../math.js";
import { COUNT } from "../objects/cards.js";

// New Year: black enamel and champagne gold. The twelve cards are the hours of a clock. In the last twelve seconds of the
// year they light up one after another, and at midnight the whole table glows. The button plays the same thing faster.
export const paint = {
  uniforms: `
uniform float uLit[12];      // how brightly each card is lit
uniform float uAll, uTurn;   // the light on everything, and how far the table has turned`,

  // A clock face: sixty minutes round the edge, longer at each card, and fine rays from the middle.
  inlay: `
vec3 inlay(vec2 p) {
  float r = length(p), turn = atan(p.x, p.y) / (2. * PI), round_ = 2. * PI * r;
  vec2 slot = slots(p);
  float gold = max(slot.x, max(ringAt(r, 9.12, .028), ringAt(r, 8.64, .014)));
  gold = max(gold, max(ringAt(r, 5.55, .03), ringAt(r, 5.36, .014)));
  float minute = abs(fract(turn * 60. + .5) - .5) / 60. * round_, hour = abs(fract(turn * 12. + .5) - .5) / 12. * round_;
  gold = max(gold, within(minute, .02) * step(8.78, r) * step(r, 9.02));
  gold = max(gold, within(hour, .055) * step(8.72, r) * step(r, 9.06));
  float t = turn * 96., ray = abs(fract(t + .5) - .5) / 96. * round_, often = fwidth(t);
  float long_ = step(abs(fract(t / 4. + .5) - .5), .13);
  float fine = within(ray, mix(.007, .013, long_)) * step(1.5, r) * step(r, mix(7.6, 8.64, long_)) * smoothstep(.45, .12, often);
  gold = max(gold, fine * mix(.42, .62, long_) * (1. - slot.y));
  // More than 1 is brighter brass: the face has to be read from far away.
  return vec3(gold * 2.1, slot.y, 0.);
}`,

  // A lit card shines on both of its sides, and on the table round its foot.
  glow: `
float glow(vec3 place, vec3 normal, int who) {
  if (who < 12) return uLit[who] + .8 * uAll;
  float r = length(place.xz), hour = (atan(place.x, place.z) + uTurn) / (2. * PI) * 12.;
  float pool = uLit[int(mod(floor(hour + .5), 12.))] * smoothstep(.5, .08, abs(fract(hour + .5) - .5)) * smoothstep(3.4, 6.6, r) * smoothstep(10.6, 8.2, r);
  return pool * (who == 12 ? .72 : .4) + uAll * mix(.45, .9, step(-1.7, place.y));
}`,

  enamel: `
vec3 enamel(float tone, int who, float other) {
  vec3 low = mix(vec3(.011, .010, .010), vec3(.066, .060, .054), smoothstep(0., .28, tone));
  return mix(low, vec3(.60, .53, .42), smoothstep(.27, 1., tone));
}`,

  // Champagne: the same gold, a little paler.
  gold: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c += vec3(.045, -.008, -.055) * k;
  // The site's gold is shaded with green. On black the shade is warm.
  c = mix(c, vec3(dot(c, vec3(.42, .46, .12))) * vec3(1.20, .97, .72), .85 * smoothstep(.62, .0, tone));
  return mix(c, vec3(dot(c, vec3(.33, .52, .15))) * vec3(1.12, 1.0, .84), .22);
}`,

  light: `
vec3 light(vec3 colour, float glow, float tone) {
  // Gold blazes, and the black enamel only takes a little warmth from it.
  float metal = smoothstep(.10, .34, max(colour.r, colour.g));
  vec3 bright = colour * vec3(1.42, 1.22, .88) + vec3(.20, .11, .02);
  bright = bright / (1. + .16 * bright * bright);
  return mix(colour + vec3(.105, .058, .020) * (.55 + tone), bright, metal) * glow + colour * (1. - glow);
}`,
};

export const sounds = {
  // One stroke of the clock for every card that comes forward, so twelve of them make midnight.
  stroke(p, at) {
    for (const [pitch, loud, long] of [[392, 0.06, 1.5], [785, 0.022, 1], [1180, 0.008, 0.5]]) note(p, at, { from: pitch, long, loud, swell: 0.004 });
  },
  // A deep bell, the small ones of a striking clock over it, and the sparks.
  midnight(p, at) {
    for (const [pitch, loud, long] of [[196, 0.2, 3.6], [393, 0.1, 2.8], [588, 0.05, 2]]) note(p, at, { from: pitch, long, loud, swell: 0.008 });
    [784, 1046.5, 1318.5, 1568].forEach((pitch, i) => chime(p, at + 0.1 + i * 0.13, pitch, 0.05));
    hiss(p, at + 0.02, { from: 2600, to: 6800, long: 1.1, loud: 0.045, sharp: 0.7, swell: 0.06 });
  },
};

const HOURS = 12;
const PACE = 0.42;   // seconds for each card when someone presses the button, or longer where the table is a picture
const SLOW = 0.8;
const RINGING = 5.4; // seconds from the stroke until everything is quiet again
const CLOCK = [0, 5.05, -9.5], LOW = [0, 4.72, -9.5]; // where the big clock hangs, behind the cards, and on a phone

const random = (low, high) => low + Math.random() * (high - low);

// A soft point of golden light, drawn once and then stamped.
function drawGleam() {
  const sheet = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), ctx = sheet.getContext("2d"), light = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, colour] of [[0, "#fff6dd"], [0.12, "#ffe2a0f0"], [0.3, "#ffb84d66"], [1, "#ff9a2600"]]) light.addColorStop(at, colour);
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 64, 64);
  return sheet;
}

// The face of the clock, drawn once for each size it is shown at.
function drawFace(size, roman) {
  const face = Object.assign(document.createElement("canvas"), { width: size, height: size }), ctx = face.getContext("2d"), half = size / 2;
  ctx.translate(half, half);
  ctx.scale(half / 100, half / 100);
  const ring = (radius, wide, colour) => { ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.lineWidth = wide; ctx.strokeStyle = colour; ctx.stroke(); };
  const shade = ctx.createRadialGradient(0, -20, 10, 0, 0, 100);
  shade.addColorStop(0, "#241d14");
  shade.addColorStop(1, "#0b0a09");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, 0, 97, 0, Math.PI * 2);
  ctx.fill();
  // Rays, as an engraver cuts them, and the brass round the edge.
  for (let i = 0; i < 180; i += 1) {
    ctx.save();
    ctx.rotate((i / 180) * Math.PI * 2);
    ctx.fillStyle = i % 3 ? "#c8a66716" : "#c8a66730";
    ctx.fillRect(-0.25, -57, 0.5, 45);
    ctx.fillStyle = i % 2 ? "#6b5530" : "#f0d7a0";
    ctx.fillRect(-0.9, -98.6, 1.8, 5.6);
    if (i % 3 === 0) { const long = i % 15 === 0; ctx.fillStyle = "#e7cc93"; ctx.fillRect(long ? -0.9 : -0.35, -88, long ? 1.8 : 0.7, long ? 7 : 4.4); }
    ctx.restore();
  }
  for (const [radius, wide, colour] of [[98.9, 1.4, "#e9cf96"], [92.6, 1.1, "#c8a667"], [80, 0.6, "#c8a667a0"], [59, 0.6, "#c8a66780"]]) ring(radius, wide, colour);
  ctx.fillStyle = "#f1dbab";
  ctx.textAlign = "center";
  ctx.font = `17px ${roman}`;
  ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((numeral, i) => {
    ctx.save();
    ctx.rotate((i / HOURS) * Math.PI * 2);
    ctx.fillText(numeral, 0, -63.5);
    ctx.restore();
  });
  return face;
}

const hand = (paper, turn, shape, colour) => {
  paper.save();
  paper.rotate(turn);
  paper.beginPath();
  shape.forEach(([x, y]) => paper.lineTo(x, y));
  paper.fillStyle = colour;
  paper.fill();
  paper.restore();
};

export function live({ still, small, play, onward, flat }) {
  const lit = new Float32Array(COUNT), roman = getComputedStyle(document.documentElement).getPropertyValue("--font-card") || "serif";
  const motes = Array.from({ length: small ? 18 : 34 }, () => ({ x: Math.random(), y: Math.random(), size: 3 + 9 * Math.random() ** 3, pace: random(0.003, 0.010), beat: random(0, 6) }));
  const sparks = [], gleam = drawGleam();
  let all = 0, turned = 0, forward = 0, count = null, face = null;

  // On the last night of the year this is the number of seconds to midnight, once there are no more than twelve.
  function tonight(now) {
    const seconds = untilMidnight(now) / 1000;
    return seconds <= HOURS && clockAt(now).countdown ? seconds : null;
  }

  // `first` is the card that was, or would have been, in front with twelve to go.
  const begin = (left, front, isReal) => {
    const shown = Math.floor(HOURS - left);
    return { left, real: isReal, shown, first: front - shown };
  };

  function strike() {
    play("midnight");
    all = 1;
    // Sparks fly off the rim of the clock all around, and from both sides of the table, like fountains.
    const many = small ? 126 : 210, rim = small ? 0.5 : 0.58;
    for (let i = 0; i < many; i += 1) {
      const side = (i % 3) - 1, angle = side ? -Math.PI / 2 + side * 0.3 + random(-0.5, 0.5) : random(-Math.PI, 0.1), speed = side ? random(1, 2.7) : random(0.4, 1.5);
      const from = side ? [side * (small ? 1.2 : 1.62) + random(-0.12, 0.12), 0.28] : [rim * Math.cos(angle), rim * Math.sin(angle) - 0.96];
      sparks.push({ x: from[0], y: from[1], vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: -Math.random() * (side ? 1.1 : 0.35), life: random(1.1, 2.6), near: side !== 0 && Math.random() < 0.6, wide: random(3, 9) });
    }
  }

  return {
    step(seconds, { turn, front }) {
      const now = Date.now(), real = still ? null : tonight(now);
      turned = turn;
      forward = front;
      if (real !== null && !(count?.real)) count = begin(real, front, true);
      if (count) {
        const before = count.left;
        count.left = count.real && before > 0 ? real ?? 0 : before - seconds / (before > 0 ? (flat ? SLOW : PACE) : 1);
        // The table goes once around, so that every card is in front when it lights up, and the first is back at midnight.
        const shown = Math.min(HOURS, Math.floor(HOURS - count.left));
        if (shown > count.shown && !count.free) onward(shown - count.shown);
        count.shown = shown;
        if (before > 0 && count.left <= 0) strike();
        for (let i = 0; i < COUNT; i += 1) {
          const since = HOURS - count.left - (i - count.first + 2 * COUNT) % COUNT; // in cards
          const wanted = count.left <= 0 || since < 0 ? 0 : 0.45 + 0.55 * Math.exp(-since * 1.6);
          lit[i] += (wanted - lit[i]) * (1 - Math.exp(-seconds * (wanted > lit[i] ? 16 : count.left <= 0 ? 1.1 : 6)));
        }
        if (count.left < -RINGING) { count = null; lit.fill(0); }
      }
      // The glow stays for a moment before it fades.
      if (all && !(count?.left > -1.1)) { all *= Math.exp(-seconds / 1.15); if (all < 0.004) all = 0; }
      for (const spark of sparks) {
        spark.age += seconds;
        if (spark.age < 0) continue;
        spark.vy += (1.5 - 0.5 * spark.vy) * seconds;
        spark.vx *= 1 - 0.7 * seconds;
        spark.x += spark.vx * seconds;
        spark.y += spark.vy * seconds;
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) if (sparks[i].age > sparks[i].life) sparks.splice(i, 1);
      if (count || all) return flat ? "air" : "table";
      // Without movement the hands still have to move on once a minute.
      return still ? 60_000 - (now % 60_000) : "air";
    },

    values: () => ({ uLit: lit, uAll: all, uTurn: turned }),

    behind(paper, view) {
      const { band, card, quiet, time } = view;
      // Specks of gold in the dark, fainter where there are words.
      for (const mote of motes) {
        const x = band.x + mote.x * band.width, y = band.y + ((mote.y - (still ? 0 : time * mote.pace)) % 1 + 1) % 1 * band.height;
        const words = quiet.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
        paper.globalAlpha = Math.min(1, (words ? 0.16 : 1) * (0.34 + 0.66 * Math.max(0, Math.sin(time * 0.9 + mote.beat)) ** 3) + 0.3 * all);
        paper.drawImage(gleam, x - mote.size, y - mote.size, mote.size * 2, mote.size * 2);
      }
      paper.globalAlpha = 1;

      const { x, y, scale } = view.at(small ? LOW : CLOCK), reach = (small ? 3.1 : 3.75) * scale, size = Math.round(reach * 2 * Math.min(2, devicePixelRatio));
      if (all) {
        const light = paper.createRadialGradient(x, y, reach * 0.3, x, y, reach * 3.4);
        light.addColorStop(0, `rgb(255 196 98 / ${0.42 * all})`);
        light.addColorStop(1, "rgb(255 176 70 / 0)");
        paper.fillStyle = light;
        paper.fillRect(x - reach * 3.4, y - reach * 3.4, reach * 6.8, reach * 6.8);
      }
      if (face?.width !== size) face = drawFace(size, roman);
      paper.drawImage(face, x - reach, y - reach, reach * 2, reach * 2);
      // The hands show the time in India, and run on to midnight when the cards count down.
      const now = Date.now(), clock = clockAt(now), full = Math.PI * 2;
      const share = count ? clamp((HOURS - count.left) / HOURS) : 0, on = share * share * (3 - 2 * share), rest = count && count.left <= 0 ? clamp((-count.left - 2.4) / 1.6) : 0;
      const towards = (angle) => (count?.real ? angle : angle + (360 - angle) * on * (1 - rest)) * (full / 360);
      paper.save();
      paper.translate(x, y);
      paper.scale(reach / 100, reach / 100);
      hand(paper, towards(clock.hour), [[-1.6, 12], [-3.6, -30], [0, -52], [3.6, -30], [1.6, 12]], "#f6e3b6");
      hand(paper, towards(clock.minute), [[-1.2, 16], [-2.5, -56], [0, -83], [2.5, -56], [1.2, 16]], "#f6e3b6");
      hand(paper, ((Math.floor(now / 1000) % 60) / 60) * full, [[-0.5, 22], [-0.4, -86], [0.4, -86], [0.5, 22]], "#d8a24c");
      paper.beginPath();
      paper.arc(0, 0, 5, 0, full);
      paper.fillStyle = "#c8a667";
      paper.fill();
      paper.restore();
      drawSparks(paper, card, false);
    },

    before(paper, view) {
      // Where the table is only a picture, its cards are lit from here.
      if (view.flat) for (const { index, corners } of view.cards) {
        const light = lit[index] + 0.8 * all;
        if (light < 0.02) continue;
        paper.globalCompositeOperation = "lighter";
        paper.globalAlpha = light * 0.34;
        paper.fillStyle = "#ffb347";
        paper.beginPath();
        corners.forEach(({ x, y }) => paper.lineTo(x, y));
        paper.fill();
      }
      paper.globalCompositeOperation = "source-over";
      drawSparks(paper, view.card, true);
    },

    act() { if (!still && !count) count = begin(HOURS, forward, false); },

    // Whoever turns the table by hand keeps it. The cards go on lighting up, and midnight still comes.
    steered() { if (count) count.free = true; },
  };

  function drawSparks(paper, { x, y, width }, near) {
    if (!sparks.length) return;
    paper.globalCompositeOperation = "lighter";
    paper.lineCap = "round";
    paper.strokeStyle = "#ffb550";
    for (const spark of sparks) {
      if (spark.near !== near || spark.age < 0) continue;
      const left = x + spark.x * width, top = y + spark.y * width, fade = 1 - spark.age / spark.life;
      // None of them passes in front of a name.
      if (near && Math.abs(spark.x) < 0.52 && spark.y > 0.4 && spark.y < 0.74) continue;
      const size = spark.wide * (0.45 + 0.55 * fade);
      paper.globalAlpha = Math.min(1, fade * 1.7) * 0.5;
      paper.lineWidth = size * 0.17;
      paper.beginPath();
      paper.moveTo(left, top);
      paper.lineTo(left - spark.vx * width * 0.04, top - spark.vy * width * 0.04);
      paper.stroke();
      paper.globalAlpha = Math.min(1, fade * 1.7) * (0.75 + 0.25 * Math.sin(spark.age * 40));
      paper.drawImage(gleam, left - size, top - size, size * 2, size * 2);
    }
    paper.globalAlpha = 1;
    paper.globalCompositeOperation = "source-over";
  }
}
