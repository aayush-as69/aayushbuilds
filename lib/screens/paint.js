import { numeral } from "../../data/cards.js";
import { both, clamp, HIGH, out, Pen, span, WIDE } from "./pen.js";
import { SCENE } from "./stories.js";

// The pointer clicks the main button, the scenes open out from there, and the page comes back at the end.
const CLICK = 0.8, OPEN = 1.2, CLOSE = 0.5;
const end = ({ scenes }) => OPEN + SCENE * scenes.length;
export const lengthOf = (story) => end(story) + CLOSE;

// Every sound in a story and when to make it, in order.
export const cuesOf = (story) => [
  [CLICK, "click"], [CLICK + 0.06, "swish"],
  ...story.scenes.flatMap(({ cues }, i) => cues.map(([at, name]) => [OPEN + i * SCENE + at, name])),
  [end(story) + 0.05, "swish"],
].sort(([a], [b]) => a - b);

// Draws one moment of a story. Wherever nothing is drawn, the picture of the landing page underneath shows through.
export function paint(context, { story, titles, seconds, fonts }) {
  const { width, height } = context.canvas;
  context.setTransform(width / WIDE, 0, 0, height / HIGH, 0, 0);
  context.clearRect(0, 0, WIDE, HIGH);
  const pen = new Pen(context, story.look, fonts);
  const x = story.button[0] * WIDE, y = story.button[1] * HIGH;

  const open = both(span(seconds, CLICK, OPEN + 0.1)) - both(span(seconds, end(story), lengthOf(story) - 0.05));
  if (open > 0) {
    context.save();
    context.beginPath();
    context.arc(x, y, open * Math.hypot(WIDE, HIGH), 0, Math.PI * 2);
    context.clip();
    context.fillStyle = story.look.paper;
    context.fillRect(0, 0, WIDE, HIGH);

    const index = clamp(Math.floor((seconds - OPEN) / SCENE), 0, story.scenes.length - 1);
    const t = seconds - OPEN - index * SCENE;
    const come = index ? out(span(t, 0, 0.24)) : 1, go = index < story.scenes.length - 1 ? span(t, SCENE - 0.14, SCENE) : 0;
    pen.at((1 - come) * 80 - go * 60, 0, () => story.scenes[index].draw(pen, Math.max(0, t)), { fade: Math.min(come * 1.4, 1 - go) });

    // Which step this is, as it is written on the project's page.
    pen.at(0, (1 - come) * 34, () => {
      const wide = pen.words(numeral(index + 1), 124, { x: 92, y: 792, align: "left", weight: 400, font: fonts.roman, fill: story.look.muted });
      pen.words(titles[index], 112, { x: 92 + wide + 40, y: 794, align: "left" });
    }, { fade: come });
    story.scenes.forEach((_, i) => pen.box(58, 14, { x: 1120 + i * 76, y: 800, round: 7, fill: i === index ? story.look.accent : story.look.faint }));
    context.restore();
  }

  if (seconds < CLICK + 0.3) {
    const go = both(span(seconds, 0, CLICK - 0.12)), press = Math.sin(Math.PI * span(seconds, CLICK - 0.12, CLICK + 0.12));
    pen.at(0, 0, () => pen.arrow(1180 + (x - 1180) * go, 940 + (y - 940) * go, press), { fade: 1 - span(seconds, CLICK + 0.1, CLICK + 0.3) });
  }
}
