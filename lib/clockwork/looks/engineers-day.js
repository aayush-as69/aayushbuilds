import { hiss, vary } from "../../sound.js";
import { clamp, mix, point, turnY } from "../math.js";
import { gear } from "../mesh.js";
import { COUNT, STEP } from "../objects/cards.js";

// Engineers' Day: Prussian blue enamel before a blueprint of the same table. A card under the pointer shows how it was
// constructed, and the button draws the plans of everything, line by line, over the real thing.
export const paint = {
  uniforms: `
uniform float uPlan[12]; // each card's construction lines: 0 none, 1 all of them but faint, 2 clear`,

  // The sheet it was drawn on: rings and rays, and round the edge a mark for every tooth of the gear.
  inlay: `
vec3 inlay(vec2 p) {
  vec2 slot = slots(p);
  float r = length(p), turn = atan(p.x, p.y) / (2. * PI), round_ = 2. * PI * r, thin = fwidth(r);
  float tooth = abs(fract(turn * 144. + .5) - .5) / 144. * round_, ray = abs(fract(turn * 48. + .5) - .5) / 48. * round_, main = abs(fract(turn * 12. + .5) - .5) / 12. * round_;
  float ring = abs(fract(r / .62) - .5) * .62;
  float faint = max((1. - smoothstep(.008, .008 + thin, ring)) * smoothstep(.34, .12, thin), within(ray, .010)) * step(2.4, r) * step(r, 8.2);
  float clear = max(ringAt(r, 8.86, .024), ringAt(r, 8.28, .014));
  clear = max(clear, within(tooth, .014) * step(8.28, r) * step(r, 8.52));
  clear = max(clear, within(main, .022) * step(8.28, r) * step(r, 8.86));
  float gold = max(slot.x, ringAt(r, 9.12, .03));
  return vec3(gold, slot.y, max(.40 * faint, clear) * (1. - slot.y));
}`,

  // Places on a card are measured in card widths from the middle of its picture.
  face: `
float hair(float distance, float width) { return 1. - smoothstep(width, width + 1.2 * fwidth(distance), abs(distance)); }
// Long and short strokes in turn, the way a centre line is drawn.
float strokes(float along) { float p = fract(along); return max(step(p, .62), step(.74, p) * step(p, .88)); }
void face(vec2 uv, int who, inout float tone, inout float green) {
  vec2 q = vec2(uv.x - .5, (uv.y - .479) * 1.4), cell = abs(fract(q / .0772 + .5) - .5) * .0772;
  float ink = .085 * max(hair(cell.x, .0008), hair(cell.y, .0008)) * step(abs(q.x), .462) * step(abs(uv.y - .5), .473);
  float drawn = min(uPlan[who], 1.), clear = clamp(uPlan[who] - 1., 0., 1.);
  if (drawn > 0.) {
    float r = length(q), round_ = fract(atan(q.x, -q.y) / (2. * PI));
    float first = clamp(drawn * 2.6, 0., 1.), then = clamp(drawn * 1.8 - .5, 0., 1.), last = clamp(drawn * 3.6 - 2.6, 0., 1.);
    // The centre lines, then the circles, with a small cross where they meet.
    float line = hair(q.x, .0016) * step(abs(q.y), .47 * first) * strokes(abs(q.y) / .15 + .31);
    line = max(line, hair(q.y, .0016) * step(abs(q.x), .455 * first) * strokes(abs(q.x) / .15 + .31));
    line = max(line, hair(r - .405, .0019) * step(round_, then));
    line = max(line, .55 * hair(r - .30, .0012) * step(1. - round_, then) * step(.4, fract(round_ * 60.)));
    float beside = abs(abs(q.x) - .405), above = abs(abs(q.y) - .405);
    line = max(line, step(.99, then) * max(hair(beside, .0018) * step(abs(q.y), .022), hair(above, .0018) * step(abs(q.x), .022)));
    // How tall the picture is, measured at its side.
    float side = q.x - .438, arrow = abs(side) - (.405 - abs(q.y)) * .28;
    line = max(line, hair(side, .0014) * step(abs(q.y), .405 * last));
    line = max(line, (1. - smoothstep(0., 1.2 * fwidth(arrow), arrow)) * step(.372, abs(q.y)) * step(abs(q.y), .405) * step(.99, last));
    line = max(line, .8 * hair(above, .0012) * step(.03, q.x) * step(q.x, .03 + .42 * last) * step(.001, last));
    ink = max(ink, line * mix(.36, .95, clear));
  }
  // The gold lies on top of the drawing.
  tone = mix(tone, .92, ink * green);
}`,

  enamel: `
vec3 enamel(float tone, int who, float other) {
  vec3 low = mix(vec3(.006, .040, .086), vec3(.018, .158, .300), smoothstep(0., .28, tone));
  low = mix(low, vec3(.66, .87, .98), smoothstep(.27, .95, tone));
  return mix(low, vec3(.55, .80, .95) * (.34 + 1.3 * tone), other);
}`,

  // The site's gold is shaded with green. On blue the shade is warm.
  gold: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c += vec3(.051, -.012, -.075) * k;
  return mix(c, vec3(dot(c, vec3(.42, .46, .12))) * vec3(1.22, .96, .66), .7 * smoothstep(.6, .0, tone));
}`,
};

export const back = "/editions/engineers-day/back.svg";

// When the pencil starts on each part of the drawing and how long it takes, in seconds.
const LINES = { wall: [0, 1.5], rim: [0.2, 0.9], teeth: [0.6, 1.1], cards: [0.95, 1.1], crank: [1.4, 0.7], angle: [1.8, 0.5], words: [2.2, 0.8] };
const DRAWN = 3, FAINT = 7, GONE = 15; // until everything is drawn, until it is faint, and until it is gone
const WALK = 6, PAUSE = 9000; // seconds for the light on the wall, and milliseconds until it sets off again

export const sounds = {
  // A pencil on paper: long lines, twelve short ones for the cards, and a few words.
  pencil(p, at) {
    for (const [start, long, loud] of [[0, 0.42, 0.09], [0.2, 0.8, 0.07], [0.62, 0.95, 0.06], [1.8, 0.4, 0.09]]) hiss(p, at + start, { from: vary(2300), to: vary(3700), long, loud, sharp: 0.6, swell: long * 0.35 });
    for (let i = 0; i < COUNT; i += 1) hiss(p, at + 0.98 + i * 0.08, { from: vary(2900), to: vary(4300), long: 0.075, loud: 0.12, sharp: 0.8, swell: 0.02 });
    for (let i = 0; i < 9; i += 1) hiss(p, at + 2.2 + i * 0.085, { from: vary(3300, 0.25), to: vary(2500, 0.25), long: vary(0.07, 0.3), loud: 0.1, sharp: 0.8, swell: 0.015 });
  },
  // One short line, when a card shows its plan.
  line(p, at) { hiss(p, at, { from: vary(2500), to: vary(3900), long: 0.2, loud: 0.07, sharp: 0.7, swell: 0.07 }); },
};

// The same gears as in objects/table.js.
const TEETH = 144, SMALL = 24, PITCH = 10.12, REACH = (PITCH * SMALL) / TEETH, CRANK = 0.98;
const BIG_GEAR = gear(TEETH, 9.94, 10.32), SMALL_GEAR = gear(SMALL, REACH - 0.18, REACH + 0.2);
// The wall shows the table from above, as wide as the real one looks: one unit of the room is this many card widths there.
const UNIT = 0.2267, WALL = 0.06, BESIDE = 1.92; // how far its middle is below the front card's, and where the crank is on it
const INK = "207 235 253", FULL = Math.PI * 2;

// The small gear goes round six times for every turn of the table, and its teeth meet the gaps.
const meshed = (where, turn) => where + Math.PI + Math.PI / SMALL + (turn + where) * (TEETH / SMALL);
// Are the words at the left of the table, or above it? Its picture starts further to the right in the first case.
const aside = ({ band }) => band.x < -1;
const place = (angle, r, y) => [Math.sin(angle) * r, y, Math.cos(angle) * r];
const line = (from, till, step, draw) => { const count = Math.max(1, Math.ceil(Math.abs(till - from) / step)); return Array.from({ length: count + 1 }, (_, i) => draw(mix(from, till, i / count))); };

// The outline of a gear, and how long it is.
function cut(points) {
  const path = new Path2D();
  points.forEach(([x, y]) => path.lineTo(x, y));
  path.closePath();
  return { path, long: points.reduce((sum, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + Math.hypot(a - x, b - y); }, 0) };
}
// Everything on the wall that turns: the two gears, the twelve cards and the arm of the crank, all seen from above.
function drawParts() {
  const cards = new Path2D(), arm = new Path2D();
  for (let i = 0; i < COUNT; i += 1) {
    const s = Math.sin(i * STEP), c = Math.cos(i * STEP);
    for (const [k, [across, out]] of [[-1.65, 6.65], [1.65, 6.65], [1.65, 6.85], [-1.65, 6.85]].entries()) cards[k ? "lineTo" : "moveTo"](s * out + c * across, c * out - s * across);
    cards.closePath();
  }
  arm.rect(-0.1, -0.13, 1.7, 0.26);
  return { big: cut(BIG_GEAR), little: cut(SMALL_GEAR), cards, arm };
}

export function live({ still, small, play, flat }) {
  const plan = new Float32Array(COUNT), font = getComputedStyle(document.documentElement).getPropertyValue("--font-instrument") || "sans-serif";
  let parts = null, over = null, until = 0, clock = null, walk = null, next = 0;

  // How much of a part is drawn by now, from 0 to 1. Slower where the pencil touches down and lifts off.
  const share = (name, i = 0, count = 1) => {
    const [start, takes] = LINES[name], each = takes / (1 + (count - 1) * 0.22), t = clamp((clock - start - i * each * 0.22) / each);
    return t * t * (3 - 2 * t);
  };
  // How strong the lines are: clear, then faint, then gone.
  const strength = () => (clock < FAINT ? mix(1, 0.4, clamp((clock - DRAWN - 1.5) / (FAINT - DRAWN - 1.5))) : 0.4 * clamp((GONE - clock) / (GONE - FAINT)));

  // The table from above, on the wall. It turns with the real one.
  function drawWall(paper, view) {
    const { card, turn, quiet } = view, beside = aside(view);
    parts ??= drawParts();
    const unit = card.width * UNIT, x = Math.sin(BESIDE) * (PITCH + REACH), y = Math.cos(BESIDE) * (PITCH + REACH), own = -meshed(BESIDE, turn);
    // The drawing is turned before it is put on the paper, so that the light on the paper stays where it is.
    const put = (path, angle, ...where) => { const made = new Path2D(); made.addPath(path, new DOMMatrix().translateSelf(...where).rotateSelf((angle * 180) / Math.PI)); return made; };
    const table = { path: put(parts.big.path, turn), long: parts.big.long, turn }, crank = { path: put(parts.little.path, own, x, y), long: parts.little.long, turn: own, x, y };
    // Fainter where there are words: at the left of the table where there is room for them, or else above it.
    const pen = (solid) => {
      const light = beside ? paper.createLinearGradient(-2 / UNIT, 0, 0.6 / UNIT, 0) : paper.createLinearGradient(0, -1.15 / UNIT, 0, -0.75 / UNIT);
      light.addColorStop(0, `rgb(${INK} / ${solid * (beside ? 0.16 : 0.1)})`);
      light.addColorStop(1, `rgb(${INK} / ${solid * (beside ? 1 : 0.5)})`);
      paper.strokeStyle = light;
    };
    paper.save();
    paper.translate(card.x, card.y + card.width * WALL);
    paper.scale(unit, unit);
    paper.lineWidth = 1 / unit;
    pen(0.4);
    for (const path of [table.path, crank.path, put(parts.cards, turn), put(parts.arm, own, x, y)]) paper.stroke(path);
    if (clock !== null) ink(paper, pen, table, crank);
    else if (walk !== null) shine(paper, pen, table, crank);
    paper.restore();
    hush(paper, quiet);
  }

  // Everything is fainter still right behind the words.
  function hush(paper, quiet) {
    paper.globalCompositeOperation = "destination-out";
    paper.fillStyle = "#000c";
    for (const [left, top, right, bottom] of quiet) paper.fillRect(left, top, right - left, bottom - top);
  }

  // Now and then a light runs along the drawing: up the side of the table to where the gears meet, and once round the small
  // one. `walk` counts its seconds, and is null while it rests.
  function shine(paper, pen, table, crank) {
    const meet = BESIDE - Math.PI / 2, first = clamp(walk / 3.4), then = clamp((walk - 3.1) / 2.8), wide = 2.4;
    const run = ({ path, long, turn }, angle, done) => {
      if (done <= 0 || done >= 1) return;
      const at = (angle - turn) / FULL; // how far along the outline that is, in whole rounds
      pen(Math.sin(Math.PI * done) ** 0.6);
      paper.setLineDash([wide, long - wide]);
      paper.lineDashOffset = -(((at % 1) + 1) % 1) * long;
      paper.stroke(path);
    };
    paper.lineWidth *= 1.5;
    run(table, mix(1.5, -meet, first), first);
    run(crank, Math.PI - meet + FULL * then, then);
  }

  // The same drawing in ink, by someone with a pair of compasses.
  function ink(paper, pen, table, crank) {
    const done = share("wall");
    const circle = (x, y, r, s) => { paper.beginPath(); paper.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + FULL * s); paper.stroke(); };
    pen(0.85 * strength());
    circle(0, 0, 9.3, done);
    circle(0, 0, 6.75, clamp(done * 1.6));
    circle(crank.x, crank.y, REACH + 0.75, clamp(done * 2 - 1));
    if (done < 1) {
      paper.beginPath();
      paper.moveTo(0, 0);
      paper.lineTo(Math.sin(FULL * done) * 9.3, -Math.cos(FULL * done) * 9.3);
      paper.stroke();
    }
    for (const { path, long } of [table, crank]) { paper.setLineDash([long * done, long]); paper.stroke(path); }
  }

  // A line through places in the room. A null lifts the pencil.
  function trace(paper, view, places) {
    paper.beginPath();
    let down = false;
    for (const each of places) {
      if (each) {
        const { x, y } = view.at(each);
        if (down) paper.lineTo(x, y); else paper.moveTo(x, y);
      }
      down = Boolean(each);
    }
    paper.stroke();
  }

  // The teeth of a gear in the room: their upper edge all along, and the front of each.
  function teeth(points, matrix, high, low, shown) {
    const upper = [], fronts = [];
    for (let i = 0; i < points.length; i += 5) {
      const corners = points.slice(i, i + 5).map(([x, z]) => point(matrix, [x, high, z]));
      if (!shown(corners[2])) { upper.push(null); continue; }
      upper.push(...corners);
      const lower = corners.slice(2, 4).map(([x, , z]) => [x, low, z]);
      fronts.push(corners[2], ...lower, corners[3], null);
    }
    return [...upper, null, ...fronts];
  }

  // The plans, drawn over the table itself.
  function drawMachine(paper, view) {
    const { turn } = view, light = strength();
    // From where the crank meets the table and on to both sides, as far as the table shows its side.
    const side = (r, y, done, most) => line(Math.max(-most, CRANK - Math.PI * done), Math.min(most, CRANK + Math.PI * done), 0.06, (angle) => place(angle, r, y));
    paper.lineJoin = "round";
    paper.lineWidth = 1.1;
    paper.strokeStyle = `rgb(${INK} / ${0.95 * light})`;

    // The angle between two cards, on the top of the table.
    const angle = share("angle"), next = Math.round(turn / STEP) * STEP - turn;
    if (angle) {
      const arc = [next, mix(next, next + STEP, angle)];
      trace(paper, view, line(...arc, 0.05, (a) => place(a, 7.7, 0)));
      for (const a of arc) trace(paper, view, [place(a, 5, 0), place(a, 8.8, 0)]);
    }
    const rim = share("rim");
    if (rim) { trace(paper, view, side(9.66, 0.1, rim, 1.95)); trace(paper, view, side(9.5, -0.86, rim, 1.35)); }
    const edge = share("teeth");
    if (edge) {
      const near = ([x, , z]) => { const a = Math.atan2(x, z), apart = Math.abs(a - CRANK); return Math.abs(a) < 1.6 && Math.min(apart, FULL - apart) < Math.PI * edge; };
      trace(paper, view, teeth(BIG_GEAR, turnY(-turn), -0.84, -1.28, near));
    }
    // The cards, furthest first. Each hides what is behind it.
    view.cards.forEach(({ corners }, i) => {
      const done = share("cards", i, COUNT);
      paper.globalCompositeOperation = "destination-out";
      paper.beginPath();
      corners.forEach(({ x, y }) => paper.lineTo(x, y));
      paper.fill();
      paper.globalCompositeOperation = "source-over";
      if (!done) return;
      paper.beginPath();
      corners.forEach((a, k) => {
        // The lines run on a little past the corners.
        const b = corners[(k + 1) % 4], past = (small ? 5 : 8) / Math.hypot(b.x - a.x, b.y - a.y), till = (1 + 2 * past) * done - past;
        paper.moveTo(mix(a.x, b.x, -past), mix(a.y, b.y, -past));
        paper.lineTo(mix(a.x, b.x, till), mix(a.y, b.y, till));
      });
      paper.stroke();
    });
    const drive = share("crank"), post = place(CRANK, PITCH + REACH, 0), stand = (each) => each && [each[0] + post[0], each[1], each[2] + post[2]];
    if (drive) {
      trace(paper, view, teeth(SMALL_GEAR.slice(0, Math.ceil(SMALL * drive) * 5), turnY(meshed(CRANK, turn)), -0.86, -1.26, () => true).map(stand));
      trace(paper, view, line(0, FULL * drive, 0.16, (a) => stand(place(a, 1.5, 1.7))));
      paper.setLineDash([12, 4, 2, 4]);
      trace(paper, view, [[0, 2, 0], [0, mix(2, -4.4, drive), 0]].map(stand));
      paper.setLineDash([]);
    }
    label(paper, view, light, next);
    hush(paper, view.quiet);
    // The lines fade where the table itself does, under the words beside it.
    if (!aside(view)) return;
    const fade = paper.createLinearGradient(0, 0, 230, 0);
    fade.addColorStop(0, "#000");
    fade.addColorStop(1, "#0000");
    paper.fillStyle = fade;
    paper.fillRect(0, 0, 230, view.height);
  }

  // What is true of this table, written where there is room for it.
  function label(paper, view, light, next) {
    const { band, card } = view, room = (band.x + band.width - card.x) / card.width, size = small ? 12.5 : 14;
    paper.font = `500 ${size}px ${font}`;
    paper.lineWidth = 1;
    paper.fillStyle = paper.strokeStyle = `rgb(${INK} / ${light})`;
    // With `to`, the words stand there, at the end of a line that leads to what they are about.
    const words = (i, text, { x, y }, to) => {
      const done = share("words", i, 4), wide = paper.measureText(text).width, left = to ? x + to[0] : x - wide / 2, low = to ? y + to[1] : y + size * 0.36;
      if (!done) return;
      if (to) {
        paper.beginPath();
        paper.arc(x, y, 2.2, 0, FULL);
        paper.fill();
        paper.beginPath();
        paper.moveTo(x, y);
        paper.lineTo(left - 6, low + 5);
        paper.lineTo(left - 6 + (wide + 8) * done, low + 5);
        paper.stroke();
      }
      paper.save();
      paper.beginPath();
      paper.rect(left - 2, low - size, (wide + 4) * done, size * 1.5);
      paper.clip();
      paper.fillText(text, left, low);
      paper.restore();
    };
    const spot = (angle, r, y) => view.at(place(angle, r, y));
    words(0, "12 cards", spot(next - 0.33, 8.02, 0));
    words(1, "30° apart", spot(next + 0.33, 8.02, 0));
    if (room > 1.9) words(2, "144 teeth", spot(0.39, 10.32, -1.28), [card.width * 0.1, card.width * 0.24]);
    if (room < 3) return;
    words(3, "24 teeth", spot(CRANK - 0.13, PITCH + REACH, -1.26), [-card.width * 0.38, card.width * 0.32]);
    const handle = spot(CRANK, PITCH + REACH, 1.7);
    words(3, "6 turns for 1 of the table", { x: handle.x, y: handle.y - card.width * 0.21 });
  }

  // Where the table is only a picture, the plan of a card is drawn on top of it, outside the gold.
  function drawPlan(paper, [a, b, c, d], light) {
    const across = [(b.x - a.x + c.x - d.x) / 2, (b.y - a.y + c.y - d.y) / 2], down = [(a.x - d.x + b.x - c.x) / 2.8, (a.y - d.y + b.y - c.y) / 2.8];
    const middle = [(d.x + c.x) / 2 + down[0] * 0.67, (d.y + c.y) / 2 + down[1] * 0.67];
    paper.save();
    paper.transform(...across, ...down, ...middle);
    paper.strokeStyle = `rgb(${INK} / ${0.9 * light})`;
    paper.lineWidth = 0.006;
    paper.beginPath();
    paper.arc(0, 0, 0.405, 0, FULL);
    for (const way of [-1, 1]) {
      paper.moveTo(way * 0.38, 0); paper.lineTo(way * 0.455, 0);
      paper.moveTo(0, way * 0.38); paper.lineTo(0, way * 0.47);
      paper.moveTo(0.03, way * 0.405); paper.lineTo(0.45, way * 0.405);
    }
    paper.moveTo(0.438, -0.405); paper.lineTo(0.438, 0.405);
    paper.stroke();
    paper.restore();
  }

  return {
    step(seconds, { front, forward }) {
      const running = clock !== null && !still;
      if (running) { clock += seconds; if (clock > GONE) clock = null; }
      const now = performance.now();
      if (now > until) over = null;
      if (walk === null && !still && now >= next) walk = 0;
      if (walk !== null) walk += seconds;
      if (running || walk > WALK) { walk = null; next = now + PAUSE; }
      let changed = false;
      for (let i = 0; i < COUNT; i += 1) {
        // While everything is drawn, the front card comes first and the others follow on both sides.
        const apart = Math.min((i - front + COUNT) % COUNT, (front - i + COUNT) % COUNT), drawing = running && clock < DRAWN && clock > 0.3 + apart * 0.24;
        const wanted = i === over || drawing ? 2 : forward[i] > 0.6 ? 1 : 0, was = plan[i];
        const pace = seconds * (wanted > was ? (was < 1 ? 1.25 : 3.4) : 2.6);
        plan[i] = still ? wanted : was < wanted ? Math.min(wanted, was + pace) : Math.max(wanted, was - pace);
        changed ||= plan[i] !== was;
      }
      if (changed && !flat) return "table";
      if (changed || running || walk !== null) return "air";
      // Nothing moves until a touched card is left alone or the light sets off again.
      const soon = Math.min(over === null ? Infinity : until, still ? Infinity : next);
      return soon < Infinity ? soon - now + 1 : "";
    },

    values: () => ({ uPlan: plan }),
    behind: drawWall,
    before(paper, view) {
      if (clock !== null) { paper.save(); drawMachine(paper, view); paper.restore(); }
      if (view.flat) for (const { index, corners } of view.cards) {
        const light = plan[index] - (index === view.front ? 1 : 0);
        if (light > 0) drawPlan(paper, corners, Math.min(1, light));
      }
    },

    // Whoever asked for less motion gets the finished drawing at once, and the next press takes it away.
    act() {
      if (still) clock = clock === null ? DRAWN : null;
      else { clock = 0; play("pencil"); }
    },

    touch({ card }) {
      if (card !== null && card !== over) play("line");
      over = card;
      until = performance.now() + 3000;
    },
  };
}
