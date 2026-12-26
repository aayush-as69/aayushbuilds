import { play } from "../sound.js";
import { still, watchStill } from "../still.js";
import { opened } from "./opened.js";
import { cuesOf, lengthOf, paint } from "./paint.js";
import { CORNERS, layOnto } from "./place.js";
import { stories } from "./stories.js";

// Runs every laptop on the page. They open as they come into view, and then take turns, so that one screen plays
// at a time. Pointing at a laptop or pressing its button plays that one at once. Once someone presses stop, nothing
// plays by itself any more.
const REST = 700; // milliseconds between two turns
const TURNS = 2; // how often a laptop plays without being asked
const FLAT = [720, 450]; // the size of a screen before it is laid onto its laptop
const FRAMES = 26; // pictures of a laptop opening, one above the other in opening.webp
const PATIENCE = 6000; // milliseconds a laptop stays shut while those are on their way

const laptops = new Set();
let current = null, waiting = 0, strip = null, stopped = false;
let lately = 0, before = 0; // when a laptop last began to open, and how many in the same moment

// Nearest the middle of the window first, then from left to right.
const place = ({ root }) => {
  const { top, left, height } = root.getBoundingClientRect();
  return Math.round(Math.abs(top + height / 2 - innerHeight / 2)) * 10 + left / innerWidth;
};

function stop() {
  if (!current) return;
  const { root, tell } = current;
  current = null;
  delete root.dataset.playing;
  root.style.removeProperty("--played");
  tell(false);
}

// Whose turn is it? Whoever has played least, starting nearest the middle of the window.
function later(wait = REST) {
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    if (current || stopped || still() || document.hidden) return;
    const ready = [...laptops].filter(({ seen, turns, root }) => seen > 0.6 && turns < TURNS && !root.dataset.lid);
    const [first] = ready.sort((a, b) => a.turns - b.turns || place(a) - place(b));
    if (first) start(first);
  }, wait);
}

function start(laptop) {
  if (current === laptop) return;
  stop();
  clearTimeout(waiting);
  current = laptop;
  laptop.turns += 1;
  const { root, canvas, slug, titles, tell } = laptop, story = stories[slug];
  const { width, height } = root.getBoundingClientRect();
  canvas.style.transform = layOnto(...FLAT, CORNERS.map(([x, y]) => [x * width, y * height]));
  canvas.width = Math.min(1280, Math.max(480, Math.round(width * 0.6 * devicePixelRatio)));
  canvas.height = Math.round(canvas.width * 0.625);
  const context = canvas.getContext("2d"), page = getComputedStyle(document.documentElement);
  const fonts = { sans: page.getPropertyValue("--font-instrument"), roman: page.getPropertyValue("--font-card") };
  const cues = cuesOf(story), length = lengthOf(story);
  let from = 0, next = 0;

  function frame(now) {
    if (current !== laptop) return;
    from ||= now;
    const seconds = (now - from) / 1000;
    if (seconds >= length) { stop(); later(); return; }
    paint(context, { story, titles, seconds, fonts });
    // Sounds that are more than a moment late were missed while the page was away.
    for (; next < cues.length && cues[next][0] <= seconds; next += 1) if (seconds - cues[next][0] < 0.15) play(cues[next][1]);
    root.style.setProperty("--played", (seconds / length).toFixed(3));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame((now) => {
    if (current !== laptop) return;
    root.dataset.playing = "";
    tell(true);
    frame(now);
  });
}

function open(laptop) {
  const { root, lid, slug } = laptop;
  laptop.ready = false;
  opened.add(slug);
  if (still()) { delete root.dataset.lid; return; }
  root.dataset.lid = "opening";
  // Several that come into view together open one after another, and one sound is enough for them all.
  const now = performance.now();
  before = now - lately < 120 ? before + 1 : 0;
  lately = now;
  if (!before) play("open");
  const delay = before * 95;
  // Run through the pictures of it opening, then fade the last one away so that the screen lights up.
  lid.animate({ backgroundPosition: ["0 0", "0 100%"] }, { delay, duration: 1150, easing: `steps(${FRAMES - 1})`, fill: "both" });
  lid.animate({ opacity: [1, 0] }, { delay: delay + 1210, duration: 260, fill: "forwards" }).finished.then(() => {
    delete root.dataset.lid;
    lid.getAnimations().forEach((animation) => animation.cancel());
    later(250);
  }, () => {});
}

const watcher = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
  for (const { target, intersectionRatio } of entries) {
    const laptop = [...laptops].find(({ root }) => root === target);
    if (!laptop) continue;
    laptop.seen = intersectionRatio;
    if (intersectionRatio > 0.35 && laptop.ready) open(laptop);
    if (current === laptop && intersectionRatio < 0.3) stop();
  }
  if (!current) later();
}, { threshold: [0, 0.29, 0.36, 0.61, 1] });

// Whoever asks for less motion halfway gets it at once.
if (watcher) watchStill(() => { if (still()) stop(); else later(); });

// The pictures of a laptop opening. The page itself comes first.
async function pictures() {
  if (document.readyState !== "complete") await new Promise((resolve) => { addEventListener("load", resolve, { once: true }); });
  strip ??= Object.assign(new Image(), { src: "/laptops/opening.webp" });
  await strip.decode();
}

// Laptops that arrive shut wait here for those pictures, and for someone to look. If they don't come, the laptop
// is simply open.
async function wait(laptop) {
  const { root } = laptop;
  root.dataset.lid = "waiting";
  try {
    if (!watcher || still()) throw new Error("Nothing opens here");
    await Promise.race([pictures(), new Promise((_, tooSlow) => { setTimeout(tooSlow, PATIENCE); })]);
  } catch {
    delete root.dataset.lid;
    later();
    return;
  }
  if (root.dataset.lid !== "waiting") return;
  laptop.ready = true;
  if (laptop.seen > 0.35) open(laptop);
}

// `tell` hears whether this laptop is playing.
export function enter({ root, lid, canvas, slug, titles, tell }) {
  const laptop = { root, lid, canvas, slug, titles, tell, seen: 0, turns: 0, ready: false };
  laptops.add(laptop);
  watcher?.observe(root);
  if (root.dataset.lid) wait(laptop);
  const near = root.closest("li") ?? root;
  let hover = 0;
  const come = ({ pointerType }) => { if (pointerType === "mouse" && !stopped && !still()) hover = setTimeout(() => { if (!root.dataset.lid) start(laptop); }, 140); };
  const go = () => clearTimeout(hover);
  near.addEventListener("pointerenter", come);
  near.addEventListener("pointerleave", go);
  return {
    play() { stopped = false; laptop.ready = false; delete root.dataset.lid; opened.add(slug); start(laptop); },
    stop() { stopped = true; stop(); },
    leave() {
      if (current === laptop) stop();
      laptops.delete(laptop);
      watcher?.unobserve(root);
      go();
      near.removeEventListener("pointerenter", come);
      near.removeEventListener("pointerleave", go);
    },
  };
}
