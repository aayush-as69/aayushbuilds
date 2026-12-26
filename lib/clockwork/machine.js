import { buildPieces, compose, pins } from "./apart.js";
import { clamp, mix } from "./math.js";
import { COUNT, STEP } from "./objects/cards.js";
import { cardBack, cardFace, signature } from "./pictures.js";
import { WireRenderer } from "./wires.js";

const GROUND = [0x0b / 255, 0x1f / 255, 0x19 / 255];
const STIFF = 60, DAMP = 13;
const SHARPNESS = [1, 0.8, 0.64, 0.5]; // what to fall back through on a slower graphics chip
const SHIFTS = [[0, 0], [0.25, -0.17], [-0.25, 0.17], [0.38, 0.39], [-0.38, -0.39], [-0.12, -0.28], [0.12, 0.28], [-0.44, 0.06]];
// What it does once by itself, as [seconds, how far apart]: go together, wait a moment, and come apart again.
const SHOW = [[0.7, 1], [2.3, 0], [3, 0], [5.4, 1]];
const ROUND = 5.5; // seconds for one full turn

const smooth = (t) => t * t * (3 - 2 * t);
const along = (steps, t) => {
  const next = steps.findIndex(([at]) => at > t);
  if (next === -1) return steps.at(-1)[1];
  if (!next) return steps[0][1];
  const [[from, a], [to, b]] = [steps[next - 1], steps[next]];
  return mix(a, b, smooth((t - from) / (to - from)));
};

// Draws the card table in pieces. People can pull it apart, turn it and see the wires it is made of. `still` leaves out
// everything that moves by itself. `onMove` hears how far apart it is and where its numbers go, `onDraw` how many times it
// has been drawn, and `onTick` every time it turns by one card.
export async function createMachine({ canvas, surface, cards, name, roman, still, onMove, onDraw, onTick, onLost }) {
  const renderer = new WireRenderer(canvas, { failIfMajorPerformanceCaveat: true });
  if (renderer.software()) throw new Error("There is no graphics chip to draw the table with");
  const { mesh, groups } = buildPieces();
  renderer.setMesh(mesh);
  for (let wait = 0; !renderer.ready() && wait < 200; wait += 1) await new Promise((resolve) => { setTimeout(resolve, 30); });
  renderer.check();
  await document.fonts.load(`40px ${roman.split(",")[0]}`).catch(() => {});
  const reverse = renderer.picture(await cardBack()), engraved = renderer.picture(signature({ name, roman }), renderer.gl.REPEAT);
  const faces = await Promise.all(cards.map(async (card) => renderer.picture(await cardFace({ ...card, roman }))));

  const state = { apart: 1, apartTo: 1, turn: 0, target: 0, speed: 0, wires: 0, wiresTo: 0 };
  let held = null, show = still ? null : 0, round = null;
  let calm = 0, drawn = 0, last = 0, slow = 0, level = 0, passed = 0, running = false, visible = true, stopped = false;

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const pixels = calm ? clamp(devicePixelRatio, 2, 3) : clamp(devicePixelRatio, 1.5, 2) * SHARPNESS[level];
    const fresh = renderer.resize(Math.round(width * pixels), Math.round(height * pixels));
    const shift = SHIFTS[Math.max(0, calm - 1) % SHIFTS.length].map((side) => side / pixels);
    const scene = compose(groups, { width, height, pixels, shift, turn: state.turn, apart: state.apart, faces, reverse, signature: engraved, ground: GROUND });
    renderer.render(scene, fresh || !calm ? 1 : calm, state.wires, calm ? SHIFTS.slice(0, 4) : undefined);
    drawn += 1;
    onDraw(drawn);
  }

  // One step of movement. Says whether anything is still moving.
  function step(seconds) {
    let moving = Boolean(held);
    if (show !== null) {
      show += seconds;
      state.apart = state.apartTo = along(SHOW, show);
      if (show > SHOW.at(-1)[0]) show = null;
      moving = true;
    }
    if (round) {
      round.at += seconds;
      state.turn = state.target = mix(round.from, round.to, smooth(clamp(round.at / ROUND)));
      if (round.at >= ROUND) round = null;
      moving = true;
    } else if (!held) {
      if (still) Object.assign(state, { turn: state.target, speed: 0 });
      state.speed += ((state.target - state.turn) * STIFF - state.speed * DAMP) * seconds;
      state.turn += state.speed * seconds;
      if (Math.abs(state.target - state.turn) < 2e-4 && Math.abs(state.speed) < 2e-3) Object.assign(state, { turn: state.target, speed: 0 });
      else moving = true;
    }
    for (const [key, pace] of [["apart", 11], ["wires", 7]]) {
      const wanted = state[`${key}To`];
      if (state[key] === wanted) continue;
      const next = still ? wanted : state[key] + (wanted - state[key]) * (1 - Math.exp(-pace * seconds));
      state[key] = Math.abs(wanted - next) < 1e-3 ? wanted : next;
      moving = true;
    }
    return moving;
  }

  function tick(now) {
    if (stopped) return;
    const gap = now - last;
    last = now;
    const moving = step(clamp(gap / 1000, 0, 1 / 30));
    if (moving && !calm) slow = gap > 26 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 9 && level < SHARPNESS.length - 1) { level += 1; slow = 0; }
    calm = moving ? 0 : calm + 1;
    const card = Math.round(state.turn / STEP);
    if (card !== passed) { passed = card; onTick(); }
    draw();
    if (moving || calm === 1) onMove(state.apart, pins(state.apart));
    running = visible && (moving || calm <= SHIFTS.length);
    if (running) requestAnimationFrame(tick);
  }

  function wake() {
    calm = 0;
    if (running || stopped || !visible) return;
    running = true;
    last = performance.now();
    slow = 0;
    requestAnimationFrame(tick);
  }

  const events = {
    pointerdown(event) {
      if (event.button || held) return;
      held = { id: event.pointerId, x: event.clientX, y: event.clientY, turn: state.turn, dragging: false, at: event.timeStamp };
      round = null;
      state.target = state.turn;
    },
    pointermove(event) {
      if (held?.id !== event.pointerId) return;
      const across = event.clientX - held.x;
      if (!held.dragging) {
        if (Math.abs(across) < 6 || Math.abs(across) < Math.abs(event.clientY - held.y)) return;
        held.dragging = true;
        held.x = event.clientX;
        surface.setPointerCapture(event.pointerId);
        surface.dataset.held = "";
      }
      // Its front edge follows the finger.
      const turn = held.turn - ((event.clientX - held.x) / canvas.clientWidth) * 2.9;
      const seconds = (event.timeStamp - held.at) / 1000;
      if (seconds > 0) state.speed = 0.5 * state.speed + 0.5 * ((turn - state.turn) / seconds);
      state.turn = turn;
      held.at = event.timeStamp;
      wake();
    },
    pointerup(event) {
      if (held?.id !== event.pointerId) return;
      const { dragging, at } = held;
      held = null;
      delete surface.dataset.held;
      const thrown = dragging && !still && event.type === "pointerup" && event.timeStamp - at < 90 ? clamp(state.speed * 0.3, -COUNT / 2 * STEP, COUNT / 2 * STEP) : 0;
      state.speed = clamp(state.speed, -9, 9);
      state.target = Math.round((state.turn + thrown) / STEP) * STEP;
      wake();
    },
    pointercancel(event) { events.pointerup(event); },
  };
  for (const [type, act] of Object.entries(events)) surface.addEventListener(type, act);

  const lost = (event) => { event.preventDefault(); stop(true); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  const sized = new ResizeObserver(wake);
  sized.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  seen.observe(canvas);

  function stop(alreadyLost = false) {
    if (stopped) return;
    stopped = true;
    for (const [type, act] of Object.entries(events)) surface.removeEventListener(type, act);
    canvas.removeEventListener("webglcontextlost", lost);
    sized.disconnect();
    seen.disconnect();
    if (!alreadyLost) renderer.dispose();
  }

  draw();
  wake();
  return {
    // By hand, which ends whatever it was doing by itself.
    pull(apart) { show = null; state.apartTo = apart; wake(); },
    // Once around, or one card on for people who asked for less motion.
    turn() {
      const from = Math.round(state.turn / STEP) * STEP;
      if (still) state.target = from + STEP; else if (!round) round = { from: state.turn, to: from + COUNT * STEP, at: 0 };
      wake();
    },
    wires(on) { state.wiresTo = Number(on); wake(); },
    stop,
  };
}
