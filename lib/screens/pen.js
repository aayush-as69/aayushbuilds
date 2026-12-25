// What the laptop screens are drawn with. A screen is 1440 by 900 however small it is shown, so everything
// here is big and simple: at the size of a tile, a word needs to be about 80 high to be read.
export const WIDE = 1440, HIGH = 900;

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const span = (t, from, to) => clamp((t - from) / (to - from));
export const out = (t) => 1 - (1 - t) ** 3;
export const both = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const mix = (a, b, share) => a + (b - a) * share;
// Grows a little too far and comes back.
export const pop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

// Small pictures, drawn around their own middle, about 100 across.
export const ICONS = {
  tick: "M-26 2-8 20 28-20",
  cross: "M-20-20 20 20M20-20-20 20",
  person: "M0-46a22 22 0 1 1 0 44a22 22 0 1 1 0-44zM-44 48c0-30 18-44 44-44s44 14 44 44z",
  house: "M0-52 60-2H42V50H14V18H-14V50H-42V-2H-60z",
  pot: "M-56-10H56L48 40a14 14 0 0 1-14 12H-34a14 14 0 0 1-14-12zM-64-26H64V-16H-64zM-10-40H10V-28H-10zM-74-2h14v12h-14zM60-2h14v12H60z",
  mask: "M-66-18C-42-36-16-30 0-20 16-30 42-36 66-18 68 14 48 36 22 32 9 30 6 16 0 16-6 16-9 30-22 32-48 36-68 14-66-18zM-46-6c10-10 22-8 30 2-10 10-22 10-30-2zM46-6c-10-10-22-8-30 2 10 10 22 10 30-2z",
  shield: "M0-58 50-38V4C50 34 28 52 0 62-28 52-50 34-50 4V-38z",
  pin: "M0 58C-32 18-42 0-42-18a42 42 0 0 1 84 0C42 0 32 18 0 58zM0-32a14 14 0 1 0 .1 0z",
  glass: "M-12-46a34 34 0 1 1-.1 0zM14 14 46 46",
  mic: "M0-56a20 20 0 0 1 20 20V0a20 20 0 0 1-40 0V-36A20 20 0 0 1 0-56zM-36-4a36 36 0 0 0 72 0M0 32V54M-20 54H20",
  book: "M0-34C-18-48-44-48-62-42V38C-44 32-18 32 0 46 18 32 44 32 62 38V-42C44-48 18-48 0-34zM0-34V46",
  folder: "M-58-40H-18L-6-24H58V42H-58z",
  camera: "M-58-26H-28L-18-42H18L28-26H58V40H-58zM0-14a20 20 0 1 0 .1 0z",
  lamp: "M-30 56H-6M-18 56V-34a22 22 0 0 1 44 0v6M12-28H40L46-12H6z",
  flag: "M-28 54V-50H36L22-26 36-2H-28",
  down: "M0-44V30M-28 4 0 32 28 4",
  send: "M-34 0H30M4-26 30 0 4 26",
  bolt: "M12-58-30 8H-4L-12 58 32-12H4z",
  cup: "M-40-34H30V10a30 30 0 0 1-30 30H-10a30 30 0 0 1-30-30zM30-22H42a14 14 0 0 1 0 28H30M-24-50v-10M-4-50v-10M16-50v-10",
  again: "M34-26A42 42 0 1 0 42 6M38-54V-24H8",
  offline: "M-52-10A74 74 0 0 1 52-10M-30 14A42 42 0 0 1 30 14M0 36h.1M-48-48 48 48",
};
const shapes = {};
const icon = (name) => { shapes[name] ??= new Path2D(ICONS[name]); return shapes[name]; };

export class Pen {
  // `look` holds the project's own colours; `sans` and `roman` are the site's two fonts.
  constructor(context, look, { sans, roman }) {
    Object.assign(this, look, { context, sans, roman });
  }

  at(x, y, draw, { grow = 1, turn = 0, fade = 1, stretch = 1 } = {}) {
    if (grow <= 0 || fade <= 0) return;
    const { context } = this;
    context.save();
    context.translate(x, y);
    context.rotate(turn);
    context.scale(grow * stretch, grow);
    context.globalAlpha *= clamp(fade);
    draw();
    context.restore();
  }

  finish({ fill, line, width = 10 }) {
    const { context } = this;
    if (fill) { context.fillStyle = fill; context.fill("evenodd"); }
    if (line) { Object.assign(context, { strokeStyle: line, lineWidth: width, lineCap: "round", lineJoin: "round" }); context.stroke(); }
  }

  // Everything below is drawn around the current middle unless it is told otherwise.
  box(width, height, { x = 0, y = 0, round = 28, ...paint }) {
    const { context } = this;
    context.beginPath();
    if (context.roundRect) context.roundRect(x - width / 2, y - height / 2, width, height, round);
    else context.rect(x - width / 2, y - height / 2, width, height);
    this.finish(paint);
  }

  circle(radius, { x = 0, y = 0, from = 0, to = 1, ...paint }) {
    this.context.beginPath();
    this.context.arc(x, y, Math.max(0, radius), (from - 0.25) * Math.PI * 2, (to - 0.25) * Math.PI * 2);
    this.finish(paint);
  }

  // A line through these points, drawn as far along as `share`.
  line(points, { share = 1, dash, ...paint }) {
    const { context } = this;
    if (share <= 0) return;
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    let left = lengths.reduce((sum, length) => sum + length, 0) * share;
    context.save();
    if (dash) context.setLineDash(dash);
    context.beginPath();
    context.moveTo(...points[0]);
    lengths.some((length, i) => {
      const part = Math.min(1, left / length);
      context.lineTo(mix(points[i][0], points[i + 1][0], part), mix(points[i][1], points[i + 1][1], part));
      left -= length;
      return left <= 0;
    });
    this.finish(paint);
    context.restore();
  }

  words(text, size, { x = 0, y = 0, fill = this.ink, align = "center", weight = 640, font = this.sans, struck } = {}) {
    const { context } = this;
    Object.assign(context, { font: `${weight} ${size}px ${font}`, textAlign: align, textBaseline: "alphabetic", fillStyle: fill });
    if ("letterSpacing" in context) context.letterSpacing = `${-size * 0.03}px`;
    context.fillText(text, x, y + size * 0.35);
    const wide = context.measureText(text).width;
    if (struck) this.line([[x - wide / 2, y], [x + wide / 2, y]], { share: struck, line: this.bad, width: size * 0.12 });
    return wide;
  }

  icon(name, size, { x = 0, y = 0, turn = 0, ...paint }) {
    this.at(x, y, () => {
      const { context } = this;
      if (paint.fill) { context.fillStyle = paint.fill; context.fill(icon(name), "evenodd"); }
      if (paint.line) { Object.assign(context, { strokeStyle: paint.line, lineWidth: paint.width ?? 11, lineCap: "round", lineJoin: "round" }); context.stroke(icon(name)); }
    }, { grow: size / 100, turn });
  }

  // A round badge with a tick (or anything else) in it that pops in.
  badge(t, { x = 0, y = 0, size = 92, name = "tick", fill = this.good, ink = this.onGood ?? "#fff" }) {
    this.at(x, y, () => { this.circle(50, { fill }); this.icon(name, 82, { line: ink, width: 14 }); }, { grow: (pop(t) * size) / 100 });
  }

  // A sheet of paper with a heading and lines of writing. `marks` colours some of the lines.
  sheet(width, height, { fill = this.card, title, lines = 4, marks = {}, share = 1 } = {}) {
    this.box(width, height, { fill, line: this.edge, width: 5, round: 22 });
    const top = -height / 2 + (title ? 128 : 66), gap = (height - (title ? 168 : 110)) / Math.max(1, lines - 1);
    if (title) this.words(title, Math.min(62, width / 5), { y: -height / 2 + 66 });
    for (let i = 0; i < lines; i += 1) {
      const long = width * (i % 3 === 2 ? 0.5 : 0.76) * clamp(share * lines - i);
      if (long > 0) this.box(long, 20, { x: -width * 0.38 + long / 2, y: top + gap * i, fill: marks[i] ?? this.faint, round: 10 });
    }
  }

  // Someone, as a head and shoulders in a circle.
  person(t, { x = 0, y = 0, size = 190, fill = this.accent, ink = this.onAccent ?? "#fff" } = {}) {
    this.at(x, y, () => { this.circle(50, { fill }); this.icon("person", 62, { y: 4, fill: ink }); }, { grow: (pop(t) * size) / 100 });
  }

  // A speech bubble that pops up from the corner it is spoken from: -1 for the left and 1 for the right.
  bubble(t, text, { x, y, side = -1, size = 66, fill = this.card, ink = this.ink, pad = 54 }) {
    const { context } = this;
    context.font = `600 ${size}px ${this.sans}`;
    const wide = context.measureText(text).width * 0.97 + pad * 2, high = size + pad * 1.5;
    this.at(x, y + high / 2, () => this.at(side < 0 ? wide / 2 : -wide / 2, -high / 2, () => {
      this.box(wide, high, { fill, round: 44 });
      context.beginPath();
      context.moveTo(side * (wide / 2 - 70), high / 2 - 6);
      context.lineTo(side * (wide / 2 - 34), high / 2 + 40);
      context.lineTo(side * (wide / 2 - 22), high / 2 - 40);
      this.finish({ fill });
      this.words(text, size, { fill: ink, weight: 600 });
    }), { grow: pop(t) });
    return wide;
  }

  // A rubber stamp coming down.
  stamp(t, text, { x = 720, y = 400, fill = this.good, size = 116, turn = -0.14 } = {}) {
    const down = clamp(t * 3.2);
    if (t <= 0) return;
    this.at(x, y, () => {
      const { context } = this;
      context.font = `700 ${size}px ${this.sans}`;
      const wide = context.measureText(text).width + 110;
      this.box(wide, size * 1.75, { fill: this.paper, line: fill, width: 14, round: 24 });
      this.words(text, size, { fill, weight: 700 });
    }, { grow: mix(2.1, 1, down ** 2), turn, fade: down * 1.6 });
  }

  // The arrow of a mouse, or of a finger on a trackpad.
  arrow(x, y, press = 0) {
    this.at(x, y, () => {
      const { context } = this;
      context.beginPath();
      [[0, 0], [0, 74], [18, 58], [31, 88], [47, 81], [34, 52], [58, 50]].forEach(([a, b]) => context.lineTo(a, b));
      context.closePath();
      this.finish({ fill: "#fff", line: "#14181a", width: 7 });
    }, { grow: 1.5 - press * 0.22 });
  }
}
