// What each project's laptop screen acts out: one scene for each of the four steps on its page, in the project's
// own colours. Everything shown is made up, like the examples in the projects' own demos.
//
// `button` is where the main button is on the project's landing page, which the pointer clicks to begin. A scene
// draws itself for a time in seconds, and `cues` says when to make which sound (see lib/sound.js).
import { both, mix, out, pop, span } from "./pen.js";

export const SCENE = 2.05;

const keys = (from, to, count) => Array.from({ length: count }, (_, i) => [mix(from, to, i / (count - 1)), "key"]);
const each = (list, from, gap, draw) => list.forEach((item, i) => draw(item, i, from + i * gap));

// Someone typing into a box.
function typing(p, t, text, { from = 0.2, to = 1.25, label, y = 420, size = 108, wide = 1200 } = {}) {
  const grow = out(span(t, 0, 0.25));
  p.at(720, y, () => {
    if (label) p.words(label, 72, { y: -205, fill: p.muted, weight: 560 });
    p.box(wide, size * 2.05, { fill: p.card, line: p.accent, width: 9, round: 34 });
    const shown = text.slice(0, Math.round(text.length * span(t, from, to)));
    const long = p.words(shown, size, { x: -wide / 2 + 60, align: "left", weight: 560 });
    if (t % 0.5 < 0.32 || (t > from && t < to)) p.box(8, size * 1.1, { x: -wide / 2 + 72 + long, fill: p.accent, round: 4 });
    p.at(wide / 2 - 95, 0, () => { p.circle(58, { fill: p.accent }); p.icon("send", 74, { line: p.onAccent ?? "#fff", width: 14 }); }, { grow: pop(span(t, to + 0.1, to + 0.4)) });
  }, { fade: grow, grow: mix(0.94, 1, grow) });
}

// Sheets of paper sliding in side by side. `check` puts a mark on each one, in turn.
function sheets(p, t, titles, { from = 0.05, gap = 0.16, wide = 320, high = 400, y = 380, apart = 390, draw } = {}) {
  const middle = (titles.length - 1) / 2;
  each(titles, from, gap, (title, i, start) => {
    const come = out(span(t, start, start + 0.4));
    p.at(720 + (i - middle) * apart, y + (1 - come) * 130, () => { p.sheet(wide, high, { title, lines: 4 }); draw?.(i, start); }, { fade: come });
  });
}

function voice(p, t, { x = 720, y = 400, wide = 900, fill = p.accent, bars = 26, loud = 1 }) {
  for (let i = 0; i < bars; i += 1) {
    const share = i / (bars - 1);
    const shape = Math.sin(share * Math.PI) ** 0.8 * loud;
    const high = 26 + 210 * shape * Math.abs(Math.sin(i * 1.7 + t * 11) * Math.cos(i * 0.6 - t * 6.5));
    p.box((wide / bars) * 0.52, high, { x: x + (share - 0.5) * wide, y, fill, round: 14 });
  }
}

// A made-up headline on a made-up advert.
function poster(p, { line, fill = p.dark, struck = 0, next, nextFill, shake = 0 }) {
  p.box(620, 600, { fill: "#f6efe2", round: 26 });
  p.icon("cup", 230, { x: shake * 6, y: -130, line: "#7a4a24", width: 9 });
  p.words(line, 58, { y: 80 - (next ? 34 : 0), fill, weight: 700, struck });
  if (next) p.words(next, 58, { y: 128, fill: nextFill, weight: 700 });
  p.box(330, 22, { y: 210, fill: "#d9cbb4", round: 11 });
}

const light = { paper: "#f7f9fc", card: "#ffffff", edge: "#dbe3ee", faint: "#dfe6f0", ink: "#0f172a", muted: "#64748b", good: "#0f9d6b", warn: "#e08a00", bad: "#dc3b3b", dark: "#2a1c12" };

export const stories = {
  flowforge: {
    look: { ...light, accent: "#2563eb" },
    button: [0.198, 0.524],
    scenes: [
      { cues: [...keys(0.2, 1.2, 10), [1.4, "click"]], draw: (p, t) => typing(p, t, "12 office chairs", { label: "What do you need?" }) },
      {
        cues: [[0.1, "pop"], [0.28, "pop"], [0.46, "pop"], [1.15, "bell"]],
        draw(p, t) {
          each([["A", "₹4,600"], ["B", "₹3,900"], ["C", "₹4,200"]], 0.05, 0.18, ([shop, price], i, start) => {
            const best = i === 1, chosen = out(span(t, 1.05, 1.35));
            p.at(330 + i * 390, 330 - (best ? 22 * chosen : 0), () => {
              p.box(330, 330, { fill: p.card, line: best && chosen > 0.5 ? p.good : p.edge, width: best && chosen > 0.5 ? 12 : 6 });
              p.words(`Shop ${shop}`, 50, { y: -92, fill: p.muted, weight: 560 });
              p.words(price, 84, { y: 26 });
              if (best) p.badge(span(t, 1.1, 1.45), { x: 146, y: -146 });
            }, { grow: pop(span(t, start, start + 0.35)), fade: best ? 1 : 1 - 0.55 * chosen });
          });
          p.box(1110, 46, { x: 720, y: 640, fill: p.faint, round: 23 });
          const spent = 1110 * 0.62 * out(span(t, 0.6, 1.3));
          if (spent > 46) p.box(spent, 46, { x: 165 + spent / 2, y: 640, fill: p.accent, round: 23 });
          p.words("Budget", 46, { x: 165, y: 572, align: "left", fill: p.muted, weight: 560 });
        },
      },
      {
        cues: [[0.15, "swish"], [1.05, "stamp"]],
        draw(p, t) {
          p.at(560, 390, () => p.sheet(520, 540, { title: "Order", lines: 5 }), { grow: mix(0.9, 1, out(span(t, 0, 0.3))), fade: span(t, 0, 0.2) });
          p.person(span(t, 0.3, 0.7), { x: 1080, y: 340, size: 270 });
          p.words("A person checks", 54, { x: 1080, y: 545, fill: p.muted, weight: 560 });
          p.stamp(span(t, 0.95, 1.5), "Approved", { x: 580, y: 430 });
        },
      },
      {
        cues: [[0.1, "swish"], [0.95, "tick"], [1.12, "tick"], [1.29, "bell"]],
        draw(p, t) {
          const near = both(span(t, 0.45, 0.85));
          sheets(p, t, ["Order", "Goods", "Invoice"], { apart: mix(440, 365, near), draw: (i) => p.badge(span(t, 0.92 + i * 0.17, 1.25 + i * 0.17), { y: 205, size: 120 }) });
        },
      },
    ],
  },

  annsetu: {
    look: { paper: "#fff8ef", card: "#ffffff", edge: "#f1dcc4", faint: "#f6e3cf", ink: "#2a1f17", muted: "#8a6a50", accent: "#d9560b", good: "#2f8f4e", warn: "#e08a00", bad: "#c23a2b" },
    button: [0.408, 0.542],
    scenes: [
      {
        cues: [[0.1, "pop"], [0.4, "tick"], [0.6, "tick"], [0.8, "tick"], [1, "tick"], [1.2, "bell"]],
        draw(p, t) {
          p.at(430, 400, () => {
            for (const side of [-1, 0, 1]) {
              const rise = (t * 0.7 + side * 0.23 + 1) % 1;
              p.at(side * 78, -190 - rise * 90, () => p.line([[-10, 40], [12, 12], [-12, -14], [10, -42]], { line: p.muted, width: 13 }), { fade: Math.sin(rise * Math.PI) * 0.6 });
            }
            p.icon("pot", 390, { fill: p.accent });
          }, { grow: pop(span(t, 0, 0.4)) });
          p.words(String(Math.round(150 * out(span(t, 0.35, 1.25)))), 270, { x: 980, y: 340 });
          p.words("meals left over", 74, { x: 980, y: 530, fill: p.muted, weight: 560 });
        },
      },
      {
        cues: [[0.1, "ping"], [0.8, "ping"], [1.15, "pop"], [1.3, "bell"]],
        draw(p, t) {
          for (const start of [0, 0.7]) {
            const go = span(t, start, start + 1.2);
            if (go > 0 && go < 1) p.circle(110 + go * 560, { x: 720, y: 390, line: p.accent, width: 12 * (1 - go) });
          }
          [[300, 205, 1], [1150, 185, 0], [1130, 520, 1], [320, 530, 0]].forEach(([x, y, open], i) => {
            const found = span(t, 0.55 + i * 0.15, 0.95 + i * 0.15);
            p.at(x, y, () => {
              p.icon("house", 215, { fill: found > 0.4 ? (open ? p.good : p.edge) : p.faint });
              if (open) p.badge(found, { x: 92, y: -76, size: 86, fill: p.ink });
              else if (found > 0.4) p.words("full", 62, { y: 144, fill: p.muted, weight: 560 });
            }, { grow: pop(span(t, 0.05 * i, 0.35 + 0.05 * i)) });
          });
          p.circle(108, { x: 720, y: 390, fill: p.accent });
          p.icon("pot", 124, { x: 720, y: 392, fill: "#fff" });
        },
      },
      {
        cues: [[0.15, "ride"], [1.5, "pop"]],
        draw(p, t) {
          const road = Array.from({ length: 41 }, (_, i) => { const s = i / 40; return [250 + 900 * s, 500 - 190 * s + Math.sin(s * Math.PI * 2) * 88]; });
          p.line(road, { line: p.edge, width: 26 });
          const go = both(span(t, 0.15, 1.5));
          p.line(road, { share: go, line: p.accent, width: 26 });
          p.icon("pot", 200, { x: 200, y: 460, fill: p.accent });
          p.icon("house", 270, { x: 1200, y: 250, fill: go > 0.97 ? p.good : p.muted });
          const [x, y] = road[Math.round(go * 40)];
          p.at(x, y - 62 + Math.sin(t * 34) * 3, () => {
            p.line([[-54, 34], [-14, 34], [14, -10], [38, -10], [54, 34]], { line: p.ink, width: 14 });
            p.line([[38, -10], [28, -48], [8, -48]], { line: p.ink, width: 14 });
            p.box(54, 48, { x: -46, y: -16, fill: p.accent, round: 8 });
            for (const wheel of [-54, 54]) p.circle(21, { x: wheel, y: 40, fill: p.paper, line: p.ink, width: 12 });
          }, { grow: 1.5 });
        },
      },
      {
        cues: [[0.2, "key"], [0.42, "key"], [0.64, "key"], [0.86, "key"], [1.2, "bell"]],
        draw(p, t) {
          const right = t > 1.15;
          each(["4", "8", "2", "1"], 0.2, 0.22, (digit, i, start) => p.at(330 + i * 260, 330, () => {
            p.box(210, 260, { fill: p.card, line: right ? p.good : t > start ? p.accent : p.edge, width: 11 });
            if (t > start) p.words(digit, 160, {});
          }));
          p.badge(span(t, 1.15, 1.5), { x: 720, y: 585, size: 170 });
        },
      },
    ],
  },

  handover: {
    look: { paper: "#0b1322", card: "#18243c", edge: "#2c3d5e", faint: "#34466a", ink: "#eef4ff", muted: "#9db0d0", accent: "#84b5ff", onAccent: "#0b1322", good: "#4fcf8a", onGood: "#07180f", warn: "#f3b73c", bad: "#ff8f86" },
    button: [0.188, 0.712],
    scenes: [
      {
        cues: [[0.15, "swish"], [0.45, "swish"], [0.75, "swish"], [1.35, "tick"]],
        draw(p, t) {
          const parts = [[250, 200, "notes", p.warn], [1190, 190, "chats", p.accent], [1180, 610, "tasks", p.good]];
          const landed = parts.filter((_, i) => t > 0.6 + i * 0.3).length;
          p.at(720, 390, () => p.sheet(430, 560, { title: "Handover", lines: 6, share: landed / 3 }), { grow: 1 + 0.03 * Math.sin(Math.PI * span(t, 0.6 + (landed - 1) * 0.3, 0.8 + (landed - 1) * 0.3)) });
          parts.forEach(([x, y, name, fill], i) => {
            const go = both(span(t, 0.15 + i * 0.3, 0.65 + i * 0.3));
            p.at(mix(x, 720, go), mix(y, 390, go), () => { p.box(300, 170, { fill, round: 30 }); p.words(name, 74, { fill: p.onAccent }); }, { grow: mix(1, 0.25, go), turn: go * 0.5, fade: 1 - span(go, 0.85, 1) });
          });
        },
      },
      {
        cues: [[0.3, "tick"], [0.6, "tick"], [0.9, "tick"], [1.25, "pop"]],
        draw(p, t) {
          p.at(470, 390, () => {
            p.sheet(560, 580, { lines: 6 });
            [0, 2, 4].forEach((line, i) => { const go = out(span(t, 0.2 + i * 0.3, 0.55 + i * 0.3)); if (go > 0) p.box(480 * go, 64, { x: -240 + 240 * go, y: -224 + line * 94, fill: "#f3b73c66", round: 14 }); });
          }, { fade: span(t, 0, 0.2) });
          each(["Decision", "Task", "Risk"], 0.45, 0.3, (name, i, start) => {
            const go = span(t, start, start + 0.4);
            p.at(mix(820, 1070, out(go)), 200 + i * 188, () => { p.box(420, 136, { fill: p.accent, round: 34 }); p.words(name, 76, { fill: p.onAccent }); }, { grow: pop(go) });
          });
        },
      },
      {
        cues: [[0.45, "tick"], [0.85, "tick"], [1.3, "buzz"]],
        draw(p, t) {
          p.at(720, 390, () => p.sheet(900, 580, { lines: 3, marks: { 2: t > 1.25 ? p.warn : p.faint } }), {});
          [0, 1, 2].forEach((line) => p.badge(span(t, 0.4 + line * 0.42, 0.7 + line * 0.42), { x: 1060, y: 166 + line * 235, size: 118, name: line === 2 ? "cross" : "tick", fill: line === 2 ? p.warn : p.good, ink: "#07180f" }));
          const go = both(span(t, 0.05, 1.25));
          p.at(560 + Math.sin(t * 5) * 90, mix(140, 570, go), () => { p.circle(34, { x: -12, y: -12, fill: "#84b5ff33" }); p.icon("glass", 100, { line: p.accent, width: 13 }); }, { grow: 2.5 });
        },
      },
      {
        cues: [[0.2, "pop"], [1.05, "stamp"]],
        draw(p, t) {
          p.at(840, 390, () => p.sheet(560, 580, { title: "Handover", lines: 5, marks: { 0: p.good, 1: p.good, 2: p.good, 3: p.good, 4: p.good } }), { fade: span(t, 0, 0.2) });
          p.person(span(t, 0.15, 0.55), { x: 340, y: 390, size: 290 });
          p.stamp(span(t, 0.95, 1.5), "Published", { x: 840, y: 420 });
        },
      },
    ],
  },

  briefready: {
    look: { paper: "#f5f7f1", card: "#ffffff", edge: "#d5dfd3", faint: "#dde6db", ink: "#1b2a25", muted: "#5f7269", accent: "#0c6b57", good: "#0c6b57", warn: "#d8960f", bad: "#c2473a" },
    button: [0.421, 0.415],
    scenes: [
      {
        cues: [[0.1, "swish"], ...keys(0.35, 1.2, 9)],
        draw(p, t) {
          const words = ["We", "want", "a", "modern", "shop,", "quickly,", "on", "a", "flexible", "budget."];
          p.at(720, 390, () => {
            p.box(1160, 560, { fill: p.card, line: p.edge, width: 6 });
            let x = -500, y = -140;
            words.slice(0, Math.ceil(words.length * span(t, 0.3, 1.2))).forEach((word) => {
              p.context.font = `500 104px ${p.sans}`;
              if (x + p.context.measureText(word).width > 520) { x = -500; y += 150; }
              x += p.words(word, 104, { x, y, align: "left", weight: 500 }) + 30;
            });
          }, { grow: mix(0.92, 1, out(span(t, 0, 0.3))), fade: span(t, 0, 0.2) });
        },
      },
      {
        cues: [[0.35, "pop"], [0.65, "pop"], [0.95, "pop"], [1.25, "tick"]],
        draw(p, t) {
          [["Decided", "shop", p.good], ["Vague", "modern", p.warn], ["Missing", "sign-off", p.bad]].forEach(([head, word, fill], i) => {
            const x = 290 + i * 430, go = out(span(t, 0.2 + i * 0.3, 0.7 + i * 0.3));
            p.box(390, 560, { x, y: 390, fill: p.card, line: p.edge, width: 6 });
            p.box(390, 26, { x, y: 124, fill, round: 13 });
            p.words(head, 70, { x, y: 210 });
            p.at(mix(720, x, go), mix(-90, 440, go), () => { p.box(320, 140, { fill, round: 38 }); p.words(word, 70, { fill: "#fff" }); }, { turn: (1 - go) * 0.5, fade: go * 2 });
          });
        },
      },
      {
        cues: [[0.15, "pop"], [0.75, "pop"]],
        draw(p, t) {
          p.bubble(span(t, 0.1, 0.5), "What does modern mean?", { x: 110, y: 330, size: 84, fill: p.accent, ink: "#fff" });
          p.bubble(span(t, 0.7, 1.1), "What’s the budget?", { x: 1330, y: 620, side: 1, size: 84, fill: p.warn, ink: "#fff" });
        },
      },
      {
        cues: [[0.1, "swish"], [0.7, "tick"], [1.05, "bell"]],
        draw(p, t) {
          p.at(470, 390, () => p.sheet(500, 580, { title: "Brief", lines: 6, share: out(span(t, 0.1, 0.8)), marks: { 0: p.good, 3: p.good } }), { grow: mix(0.9, 1, out(span(t, 0, 0.3))) });
          p.at(1070, 320 + Math.abs(Math.sin(t * 5)) * 26, () => p.icon("down", 280, { line: p.accent, width: 15 }), { fade: span(t, 0.4, 0.6) });
          each(["PDF", "Word"], 0.75, 0.2, (kind, i, start) => p.at(945 + i * 250, 590, () => { p.box(226, 118, { fill: p.accent, round: 28 }); p.words(kind, 66, { fill: "#fff" }); }, { grow: pop(span(t, start, start + 0.35)) }));
        },
      },
    ],
  },

  brandguard: {
    look: { paper: "#0d0a17", card: "#1d1830", edge: "#3a3159", faint: "#3b3458", ink: "#f6f3ff", muted: "#a79fc6", accent: "#a68bfb", onAccent: "#150f28", good: "#4fd08d", onGood: "#07180f", warn: "#f0b54a", bad: "#e5484d", dark: "#2a1c12" },
    button: [0.083, 0.682],
    scenes: [
      {
        cues: [[0.1, "swish"], [0.42, "thud"]],
        draw(p, t) {
          const land = span(t, 0.05, 0.45);
          p.at(720, 390 - 640 * (1 - land ** 2), () => poster(p, { line: "The best coffee in India" }), { turn: 0.09 * (1 - out(span(t, 0.4, 0.8))) });
        },
      },
      {
        cues: [[0.15, "scan"], [1.1, "buzz"]],
        draw(p, t) {
          const caught = t > 1.08;
          p.at(720, 390, () => poster(p, { line: "The best coffee in India", fill: caught ? p.bad : p.dark }));
          const y = mix(90, 690, both(span(t, 0.1, 1.5)));
          p.box(760, 14, { x: 720, y, fill: p.accent, round: 7 });
          p.box(760, 90, { x: 720, y: y - 46, fill: "#a68bfb33", round: 0 });
          if (caught) p.line(Array.from({ length: 23 }, (_, i) => [410 + i * 28, 520 + (i % 2) * 16]), { line: p.bad, width: 10 });
          p.badge(span(t, 1.08, 1.4), { x: 1130, y: 470, size: 150, name: "cross", fill: p.bad });
        },
      },
      {
        cues: [[0.15, "swish"], ...keys(0.4, 1.15, 8), [1.35, "bell"]],
        draw(p, t) {
          const next = "Slow-steeped coffee";
          p.at(720, 390, () => poster(p, { line: "The best coffee in India", fill: p.bad, struck: out(span(t, 0.1, 0.35)), next: next.slice(0, Math.round(next.length * span(t, 0.35, 1.2))) || " ", nextFill: "#12734a" }));
          p.badge(span(t, 1.3, 1.6), { x: 1130, y: 520, size: 150 });
        },
      },
      {
        cues: [[0.2, "pop"], [1.05, "stamp"]],
        draw(p, t) {
          p.at(900, 390, () => poster(p, { line: "Slow-steeped coffee" }));
          p.person(span(t, 0.1, 0.5), { x: 330, y: 340, size: 290 });
          p.words("Someone else", 62, { x: 330, y: 560, fill: p.muted, weight: 560 });
          p.stamp(span(t, 0.95, 1.5), "Approved", { x: 900, y: 330, fill: "#12a566" });
        },
      },
    ],
  },

  maskchat: {
    look: { paper: "#050b0e", card: "#122730", edge: "#1f4454", faint: "#264956", ink: "#ecf8fc", muted: "#8fb3c0", accent: "#22a5cf", onAccent: "#031014", good: "#3ccf91", onGood: "#04150d", warn: "#efb443", bad: "#ff6f61" },
    button: [0.109, 0.829],
    scenes: [
      {
        cues: [[0.1, "pop"], [0.7, "swish"], [1.05, "pop"]],
        draw(p, t) {
          const turn = span(t, 0.65, 1.1), after = turn > 0.5;
          p.at(720, 390, () => {
            p.box(880, 520, { fill: after ? p.accent : p.card, line: p.edge, width: 6, round: 48 });
            if (after) { p.icon("mask", 330, { y: -80, fill: p.onAccent }); p.words("Blue Fox", 128, { y: 150, fill: p.onAccent }); }
            else { p.person(1, { y: -80, size: 240, fill: p.faint, ink: p.ink }); p.words("Your name", 128, { y: 150 }); }
          }, { stretch: Math.max(0.02, Math.abs(Math.cos(turn * Math.PI))), grow: pop(span(t, 0, 0.35)) });
        },
      },
      {
        cues: [[0.1, "ping"], [0.75, "tick"], [0.92, "tick"], [1.09, "bell"]],
        draw(p, t) {
          const picked = [0, 3, 4];
          const mentors = Array.from({ length: 6 }, (_, i) => {
            const turn = picked.indexOf(i);
            return [830 + (i % 2) * 330, 165 + Math.floor(i / 2) * 225, turn < 0 ? 0 : span(t, 0.7 + turn * 0.17, 1.05 + turn * 0.17)];
          });
          for (const [x, y, go] of mentors) p.line([[430, 390], [x, y]], { share: out(go), line: p.accent, width: 12 });
          mentors.forEach(([x, y, go], i) => {
            p.person(span(t, 0.04 * i, 0.3 + 0.04 * i), { x, y, size: 190, fill: go > 0.5 ? p.accent : p.card, ink: go > 0.5 ? p.onAccent : p.muted });
          });
          p.circle(150, { x: 300, y: 390, fill: p.accent });
          p.icon("mask", 210, { x: 300, y: 390, fill: p.onAccent });
        },
      },
      {
        cues: [[0.1, "pop"], [0.55, "pop"], [1, "pop"], [1.4, "buzz"]],
        draw(p, t) {
          p.bubble(span(t, 0.05, 0.4), "I’m stuck on arrays", { x: 1340, y: 190, side: 1, size: 80, fill: p.accent, ink: p.onAccent });
          p.bubble(span(t, 0.5, 0.85), "Let’s go step by step", { x: 100, y: 400, size: 80 });
          const blocked = t > 1.38;
          p.bubble(span(t, 0.95, 1.3), blocked ? "Phone number hidden" : "Call me on 98…", { x: 1340, y: 610, side: 1, size: 72, fill: blocked ? p.bad : p.accent, ink: p.onAccent });
        },
      },
      {
        cues: [[0.15, "pop"], [0.6, "tick"], [1.1, "bell"]],
        draw(p, t) {
          p.at(420, 390, () => { p.box(480, 260, { fill: p.card, round: 48 }); for (const y of [-50, 0, 50]) p.box(y ? 340 : 250, 24, { x: y ? 0 : -45, y, fill: p.faint, round: 12 }); });
          p.icon("flag", 170 * pop(span(t, 0.1, 0.45)), { x: 640, y: 230, line: p.bad, width: 16 });
          p.line([[720, 390], [890, 390]], { share: out(span(t, 0.5, 0.8)), line: p.muted, width: 12, dash: [2, 30] });
          p.at(1080, 390, () => p.icon("shield", 370, { fill: p.accent }), { grow: pop(span(t, 0.65, 1.05)) });
          p.badge(span(t, 1.05, 1.4), { x: 1080, y: 385, size: 190 });
        },
      },
    ],
  },

  terrasync: {
    look: { paper: "#f4f1e8", card: "#ffffff", edge: "#d7dbcb", faint: "#dfe4d6", ink: "#16342b", muted: "#64786d", accent: "#1f6b55", good: "#1f8a5b", warn: "#d8960f", bad: "#c2473a" },
    button: [0.103, 0.781],
    scenes: [
      {
        cues: [[0.5, "shutter"], [1.1, "pop"]],
        draw(p, t) {
          p.at(500, 390, () => {
            p.box(400, 600, { fill: p.ink, round: 60 });
            p.box(344, 500, { fill: "#cfd8d2", round: 34 });
            p.icon("lamp", 300, { y: 20, line: p.ink, width: 11 });
            const flash = 1 - span(t, 0.5, 0.85);
            if (t > 0.48 && flash > 0) p.at(0, 0, () => p.box(344, 500, { fill: "#fff", round: 34 }), { fade: flash });
          }, { grow: pop(span(t, 0, 0.4)) });
          p.at(1010, 330 - 150 * (1 - out(span(t, 0.95, 1.25))), () => p.icon("pin", 330, { fill: p.accent }), { fade: span(t, 0.95, 1.1) });
          p.at(0, 0, () => p.words("Light broken", 84, { x: 1010, y: 600 }), { fade: span(t, 1, 1.25) });
        },
      },
      {
        cues: [[0.2, "tick"], [0.4, "tick"], [0.6, "tick"], [1.1, "bell"]],
        draw(p, t) {
          each(["Water", "Electrical", "Roads"], 0.12, 0.2, (name, i, start) => {
            const chosen = i === 1 && t > 1.05;
            p.at(720, 175 + i * 212, () => {
              p.box(820, 170, { fill: chosen ? p.accent : p.card, line: chosen ? p.accent : p.edge, width: 7, round: 44 });
              p.words(name, 96, { fill: chosen ? "#fff" : p.ink });
            }, { grow: pop(span(t, start, start + 0.35)), fade: t > 1.05 && !chosen ? 0.45 : 1 });
          });
        },
      },
      {
        cues: [[0.4, "buzz"], [0.75, "swish"], [1.3, "bell"]],
        draw(p, t) {
          p.circle(190, { x: 440, y: 370, line: p.faint, width: 46 });
          p.circle(190, { x: 440, y: 370, to: 0.55 * out(span(t, 0.05, 0.5)), line: p.warn, width: 46 });
          p.words("Not sure", 76, { x: 440, y: 370 });
          p.line([[690, 370], [820, 370]], { share: span(t, 0.6, 0.85), line: p.muted, width: 13, dash: [2, 32] });
          p.at((1 - out(span(t, 0.7, 1.1))) * 260, 0, () => p.person(1, { x: 1060, y: 370, size: 330 }), { fade: span(t, 0.7, 0.95) });
          p.badge(span(t, 1.25, 1.6), { x: 1190, y: 500, size: 140 });
        },
      },
      {
        cues: [[0.2, "tick"], [0.65, "tick"], [1.15, "bell"]],
        draw(p, t) {
          const fixed = t > 1.12;
          if (fixed) p.at(400, 330, () => { p.context.beginPath(); p.context.moveTo(10, -40); p.context.lineTo(-90, 300); p.context.lineTo(190, 300); p.context.lineTo(100, -40); p.finish({ fill: "#ffd76a88" }); }, { fade: span(t, 1.12, 1.4) });
          p.icon("lamp", 470, { x: 380, y: 350, line: p.ink, width: 10 });
          each(["Sent", "Fixing", "Fixed"], 0.15, 0.48, (name, i, start) => {
            const y = 190 + i * 200, done = span(t, start, start + 0.3);
            if (i) p.line([[800, y - 150], [800, y - 50]], { share: span(t, start - 0.25, start), line: p.good, width: 14 });
            p.circle(48, { x: 800, y, fill: p.faint });
            p.badge(done, { x: 800, y, size: 104 });
            p.words(name, 100, { x: 890, y, align: "left", fill: done > 0 ? p.ink : p.muted });
          });
        },
      },
    ],
  },

  mentiq: {
    look: { paper: "#f5f3ec", card: "#ffffff", edge: "#d9d8ca", faint: "#e2e1d5", ink: "#22302a", muted: "#6b756d", accent: "#2f5a47", good: "#2f8a5e", warn: "#c98a1a", bad: "#c2473a" },
    button: [0.155, 0.524],
    scenes: [
      {
        cues: [[0.1, "thud"], [0.3, "thud"], [0.5, "thud"], [1.05, "swish"], [1.3, "pop"]],
        draw(p, t) {
          each([[p.accent, "Physics"], [p.warn, "Maths"], ["#8a5a3c", "Python"]], 0, 0.2, ([fill, name], i, start) => {
            const fall = span(t, start, start + 0.18), pick = i === 2 ? out(span(t, 0.95, 1.35)) : 0;
            p.at(mix(500, 1010, pick), 560 - i * 150 - 500 * (1 - fall ** 2) + pick * 130, () => { p.box(560, 134, { fill, round: 18 }); p.box(26, 134, { x: -230, fill: "#ffffff55", round: 0 }); p.words(name, 78, { x: 20, fill: "#fff" }); }, { turn: pick * -0.06 });
          });
          p.badge(span(t, 1.25, 1.6), { x: 1270, y: 300, size: 130 });
        },
      },
      {
        cues: [[0.55, "click"], [0.7, "buzz"], [1.2, "bell"]],
        draw(p, t) {
          p.words("5 × 0.2 = ?", 118, { x: 720, y: 135 });
          each([["10", 0], ["1", 1], ["0.1", 0]], 0.05, 0.12, ([answer, right], i, start) => {
            const wrong = i === 0 && t > 0.65, found = right && t > 1.15;
            p.at(330 + i * 390, 430, () => {
              p.box(330, 300, { fill: found ? p.good : wrong ? p.bad : p.card, line: found ? p.good : wrong ? p.bad : p.edge, width: 7 });
              p.words(answer, 140, { fill: found || wrong ? "#fff" : p.ink });
            }, { grow: pop(span(t, start, start + 0.35)) * (found ? 1 + 0.06 * Math.sin(Math.PI * span(t, 1.15, 1.45)) : 1) });
            if (wrong) p.badge(span(t, 0.65, 0.95), { x: 330, y: 625, size: 120, name: "cross", fill: p.bad });
            if (found) p.badge(span(t, 1.15, 1.45), { x: 720, y: 625, size: 120 });
          });
        },
      },
      {
        cues: [[0.25, "swish"], [0.95, "thud"], [1.2, "tick"]],
        draw(p, t) {
          for (const i of [2, 1]) p.box(520, 330, { x: 860 + i * 34, y: 420 - i * 34, fill: p.card, line: p.edge, width: 6 });
          const go = both(span(t, 0.2, 0.95)), around = Math.sin(go * Math.PI);
          p.at(mix(400, 860, go), 420 - around * 250, () => { p.box(520, 330, { fill: p.card, line: p.warn, width: 12 }); p.words("5 × 0.2", 118, {}); }, { turn: around * 0.22, grow: mix(0.8, 1, go) });
          p.at(330, 220, () => p.icon("again", 250, { line: p.accent, width: 13 }), { turn: -t * 2.2, fade: span(go, 0.35, 0.7) });
        },
      },
      {
        cues: [[0.1, "pop"], [0.65, "pop"], [1.1, "tick"]],
        draw(p, t) {
          p.bubble(span(t, 0.05, 0.4), "Why is that?", { x: 1330, y: 200, side: 1, size: 92, fill: p.accent, ink: "#fff" });
          p.bubble(span(t, 0.6, 0.95), "0.2 is one fifth", { x: 110, y: 440, size: 92 });
          p.at(720, 640, () => { p.icon("offline", 92, { x: -400, line: p.muted, width: 12 }); p.words("Works without internet", 70, { x: 40, fill: p.muted, weight: 560 }); }, { fade: span(t, 1.05, 1.3) });
        },
      },
    ],
  },

  exceptionpilot: {
    look: { paper: "#f5faf6", card: "#ffffff", edge: "#d3e3d7", faint: "#dcebdf", ink: "#142019", muted: "#5d7264", accent: "#1c7a35", good: "#1c7a35", warn: "#d8960f", bad: "#cf2f2f" },
    button: [0.108, 0.562],
    scenes: [
      {
        cues: [[0.05, "swish"], [0.25, "swish"], [0.45, "swish"]],
        draw: (p, t) => sheets(p, t, ["Order", "Delivery", "Invoice"], { gap: 0.2, high: 440, draw: (i) => { p.box(270, 190, { y: 70, fill: p.card, round: 10 }); p.words(["100", "95", "100"][i], 150, { y: 70 }); } }),
      },
      {
        cues: [[0.35, "scan"], [0.95, "buzz"]],
        draw(p, t) {
          sheets(p, 9, ["Order", "Delivery", "Invoice"], { high: 440, draw: (i) => { p.box(270, 190, { y: 70, fill: p.card, round: 10 }); p.words(["100", "95", "100"][i], 150, { y: 70, fill: i === 1 && t > 0.9 ? p.bad : p.ink }); } });
          p.at(720, 450, () => p.circle(150, { to: out(span(t, 0.6, 1.05)), line: p.bad, width: 20 }), { stretch: 1.12 });
          p.badge(span(t, 1.05, 1.4), { x: 900, y: 200, size: 140, name: "cross", fill: p.bad });
        },
      },
      {
        cues: [[0.15, "page"], [0.5, "page"], [1.1, "tick"]],
        draw(p, t) {
          p.at(720, 380, () => {
            for (const side of [-1, 1]) {
              p.box(500, 580, { x: side * 252, fill: p.card, line: p.edge, width: 6, round: 16 });
              for (let i = 0; i < 6; i += 1) p.box(i % 3 === 2 ? 220 : 380, 20, { x: side * 252 - (i % 3 === 2 ? 80 : 0), y: -200 + i * 80, fill: p.faint, round: 10 });
            }
            for (const start of [0.1, 0.45]) {
              const go = span(t, start, start + 0.4);
              if (go > 0 && go < 1) p.at(0, 0, () => p.box(500, 580, { x: 252, fill: "#eef5ef", line: p.edge, width: 6, round: 16 }), { stretch: Math.cos(go * Math.PI) || 0.01 });
            }
            const lit = out(span(t, 0.95, 1.3));
            if (lit > 0) { p.box(440 * lit, 150, { x: 252, y: -40, fill: "#1c7a35", round: 18 }); if (lit > 0.6) p.words("Rule 7", 100, { x: 252, y: -40, fill: "#fff" }); }
          });
        },
      },
      {
        cues: [[0.1, "pop"], [0.55, "tick"], [0.75, "pop"], [1.2, "tick"], [1.4, "bell"]],
        draw(p, t) {
          each(["Suggests", "Approves"], 0.05, 0.65, (name, i, start) => {
            p.person(span(t, start, start + 0.4), { x: 400 + i * 640, y: 330, size: 340, fill: i ? p.accent : p.ink });
            p.at(0, 0, () => p.words(name, 84, { x: 400 + i * 640, y: 590 }), { fade: span(t, start, start + 0.25) });
            p.badge(span(t, start + 0.45, start + 0.8), { x: 530 + i * 640, y: 450, size: 140 });
          });
          p.line([[600, 330], [835, 330]], { share: span(t, 0.5, 0.8), line: p.muted, width: 14, dash: [2, 34] });
        },
      },
    ],
  },

  "bharatcode-atlas": {
    look: { paper: "#f7f8f4", card: "#ffffff", edge: "#d6ddd8", faint: "#d9e2dc", ink: "#11181c", muted: "#5f6d6a", accent: "#0f8a6d", good: "#0f8a6d", warn: "#d8960f", bad: "#c2473a" },
    button: [0.143, 0.53],
    scenes: [
      {
        cues: [...keys(0.1, 0.6, 6), [0.8, "ping"], [1.3, "bell"]],
        draw(p, t) {
          // One dot for each of the 294 projects.
          const go = span(t, 0.65, 1.4);
          for (let i = 0; i < 294; i += 1) {
            const column = i % 21, row = Math.floor(i / 21), found = Math.abs(Math.sin(i * 12.9) * 4375.5) % 1 < 0.07 && column / 21 < go;
            p.circle(found ? 21 : 10, { x: 145 + column * 57.5, y: 205 + row * 38, fill: found ? p.accent : p.faint });
          }
          p.at(720, 105, () => { p.box(1210, 116, { fill: p.card, line: p.accent, width: 7, round: 58 }); p.icon("glass", 62, { x: -540, line: p.muted, width: 15 }); p.words("study apps".slice(0, Math.round(10 * span(t, 0.05, 0.65))), 68, { x: -480, align: "left", weight: 560 }); });
        },
      },
      {
        cues: [[0.15, "swish"], [0.5, "pop"], [0.7, "pop"], [0.9, "pop"]],
        draw(p, t) {
          each([["React", p.accent], ["Python", p.warn], ["Maps", p.ink]], 0.45, 0.2, ([name, fill], i, start) => {
            const go = span(t, start, start + 0.45);
            p.at(mix(480, 1010, out(go)), mix(420, 180 + i * 205, out(go)), () => { p.box(460, 150, { fill, round: 40 }); p.words(name, 88, { fill: "#fff" }); }, { grow: pop(go) });
          });
          p.icon("folder", 560 * pop(span(t, 0, 0.4)), { x: 420, y: 400, fill: p.ink });
        },
      },
      {
        cues: [[0.3, "tick"], [0.55, "tick"], [0.8, "tick"], [1.1, "tick"]],
        draw(p, t) {
          each([[0.85, 0.5, 0.7], [0.55, 0.9, 0.45]], 0, 0.1, (bars, side) => {
            const x = 400 + side * 640;
            p.box(560, 580, { x, y: 390, fill: p.card, line: p.edge, width: 6 });
            p.words(side ? "B" : "A", 96, { x, y: 180 });
            bars.forEach((size, i) => {
              const long = 460 * size * out(span(t, 0.25 + i * 0.25 + side * 0.08, 0.7 + i * 0.25));
              p.box(460, 46, { x, y: 330 + i * 120, fill: p.faint, round: 23 });
              if (long > 46) p.box(long, 46, { x: x - 230 + long / 2, y: 330 + i * 120, fill: side ? p.ink : p.accent, round: 23 });
            });
          });
        },
      },
      {
        cues: [[0.3, "tick"], [0.65, "tick"], [1, "bell"]],
        draw(p, t) {
          each(["To study", "Studying", "Learned"], 0.05, 0.12, (name, i, start) => p.at(720, 175 + i * 212, () => {
            p.box(920, 170, { fill: p.card, line: p.edge, width: 6, round: 40 });
            p.words(name, 92, { x: -270, align: "left" });
            p.circle(48, { x: -365, line: p.faint, width: 12 });
            p.badge(span(t, 0.25 + i * 0.35, 0.55 + i * 0.35), { x: -365, size: 110 });
          }, { grow: mix(0.92, 1, out(span(t, start, start + 0.3))), fade: span(t, start, start + 0.2) }));
        },
      },
    ],
  },

  voiceops: {
    look: { paper: "#fbfdf6", card: "#ffffff", edge: "#dbe6d2", faint: "#e4eedb", ink: "#14323b", muted: "#5d7478", accent: "#a6e23c", onAccent: "#14323b", good: "#1f8a5b", warn: "#d8960f", bad: "#c2473a" },
    button: [0.175, 0.594],
    scenes: [
      {
        cues: [[0.15, "voice"]],
        draw(p, t) {
          p.at(300, 380, () => { p.circle(150, { fill: p.accent }); p.icon("mic", 170, { line: p.onAccent, width: 12 }); }, { grow: pop(span(t, 0, 0.35)) });
          voice(p, t, { x: 940, y: 330, wide: 820, fill: p.ink, loud: Math.sin(Math.PI * span(t, 0.1, 1.55)) ** 0.5 || 0 });
          p.words("Where is my order?", 88, { x: 940, y: 590, weight: 560, fill: p.muted });
        },
      },
      {
        cues: [[0.1, "page"], [0.4, "page"], [0.7, "page"], [1.15, "bell"]],
        draw(p, t) {
          for (let i = 0; i < 4; i += 1) {
            const go = i < 3 ? out(span(t, 0.05 + i * 0.3, 0.45 + i * 0.3)) : 0, last = i === 3;
            p.at(720 - go * 900, 390, () => p.sheet(520, 580, { title: ["Returns", "Refunds", "Warranty", "Delivery"][i], lines: 6, marks: last && t > 1.1 ? { 1: p.good, 2: p.good } : {} }), { turn: -go * 0.35, fade: i < 3 ? 1 - go : span(t, 0.8, 0.95) });
          }
          p.badge(span(t, 1.1, 1.45), { x: 985, y: 130, size: 150 });
        },
      },
      {
        cues: [...keys(0.2, 1.05, 6), [1.3, "bell"]],
        draw(p, t) {
          p.words("Your PIN code", 80, { x: 720, y: 150, fill: p.muted, weight: 560 });
          for (let i = 0; i < 6; i += 1) {
            const typed = t > 0.2 + i * 0.17;
            p.box(168, 210, { x: 245 + i * 190, y: 360, fill: p.card, line: t > 1.25 ? p.good : typed ? p.ink : p.edge, width: 9 });
            if (typed) p.circle(26, { x: 245 + i * 190, y: 360, fill: p.ink });
          }
          p.badge(span(t, 1.25, 1.6), { x: 720, y: 600, size: 160 });
        },
      },
      {
        cues: [[0.1, "pop"], [0.3, "answer"], [1.4, "bell"]],
        draw(p, t) {
          p.bubble(span(t, 0.05, 0.4), "It arrives today", { x: 150, y: 250, size: 128, fill: p.accent, ink: p.onAccent, pad: 72 });
          voice(p, t, { x: 720, y: 580, wide: 1000, fill: p.ink, bars: 30, loud: 0.8 * (Math.sin(Math.PI * span(t, 0.25, 1.5)) ** 0.5 || 0) });
        },
      },
    ],
  },

  meetloop: {
    look: { ...light, accent: "#3355d1" },
    button: [0.82, 0.164],
    scenes: [
      {
        cues: keys(0.15, 1.4, 13),
        draw(p, t) {
          each([["A", "Ship on Friday?", p.accent], ["B", "Yes, I’ll test it", "#0f9d6b"], ["C", "I’ll tell clients", "#e08a00"]], 0.1, 0.45, ([who, line, fill], i, start) => {
            const y = 175 + i * 210, go = span(t, start, start + 0.12);
            p.at(270, y, () => { p.circle(74, { fill }); p.words(who, 78, { fill: "#fff" }); }, { grow: pop(go) });
            p.words(line.slice(0, Math.round(line.length * span(t, start + 0.05, start + 0.45))), 104, { x: 400, y, align: "left", weight: 560 });
          });
        },
      },
      {
        cues: [[0.2, "swish"], [0.55, "pop"], [0.95, "pop"]],
        draw(p, t) {
          p.at(350, 390, () => {
            p.sheet(480, 580, { lines: 6 });
            [1, 4].forEach((line, i) => { const go = out(span(t, 0.15 + i * 0.4, 0.5 + i * 0.4)); if (go > 0) p.box(410 * go, 62, { x: -205 + 205 * go, y: -224 + line * 94, fill: "#ffd96a99", round: 12 }); });
          });
          each([["Test it", "Fri"], ["Tell clients", "Mon"]], 0.5, 0.4, ([task, day], i, start) => {
            const go = span(t, start, start + 0.4);
            p.at(mix(700, 1010, out(go)), 250 + i * 285, () => {
              p.box(680, 230, { fill: p.card, line: p.edge, width: 6 });
              p.words(task, 82, { x: -290, y: -32, align: "left" });
              p.box(150, 70, { x: -215, y: 60, fill: p.accent, round: 35 });
              p.words(day, 50, { x: -215, y: 60, fill: "#fff" });
            }, { grow: pop(go) });
          });
        },
      },
      {
        cues: [[0.1, "swish"], [0.6, "thud"], [0.7, "buzz"]],
        draw(p, t) {
          const near = span(t, 0.1, 0.6) ** 2, knock = Math.sin(Math.PI * span(t, 0.6, 0.85)) * 26;
          [["Old", "Ship Friday"], ["New", "Ship Monday"]].forEach(([age, plan], i) => {
            const side = i ? 1 : -1;
            p.at(720 + side * (mix(640, 325, near) + knock), 390, () => { p.box(570, 360, { fill: p.card, line: t > 0.62 ? p.bad : p.edge, width: 10 }); p.words(age, 64, { y: -90, fill: p.muted, weight: 560 }); p.words(plan, 88, { y: 40 }); }, { turn: side * 0.03 * near });
          });
          p.at(720, 185, () => { p.circle(100, { fill: p.warn }); p.icon("bolt", 130, { fill: "#fff" }); }, { grow: pop(span(t, 0.6, 0.95)) });
        },
      },
      {
        cues: [[0.3, "click"], [0.4, "tick"], [0.85, "swish"], [1.25, "bell"]],
        draw(p, t) {
          const go = both(span(t, 0.75, 1.25));
          p.box(520, 600, { x: 1050, y: 390, fill: p.faint });
          p.words("Tasks", 72, { x: 1050, y: 160 });
          p.box(440, 130, { x: 1050, y: 610, fill: p.card, round: 22 });
          p.box(300, 22, { x: 1010, y: 610, fill: p.edge, round: 11 });
          p.at(mix(400, 1050, go), mix(390, 370, go) - Math.sin(go * Math.PI) * 120, () => {
            p.box(520, 260, { fill: p.card, line: t > 0.38 ? p.good : p.edge, width: 10 });
            p.words("Test it", 96, {});
            p.badge(span(t, 0.36, 0.7), { x: 240, y: -120, size: 130 });
          }, { grow: mix(1, 0.84, go) });
        },
      },
    ],
  },
};
