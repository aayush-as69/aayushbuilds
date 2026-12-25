import { clamp } from "./math.js";
import { COUNT, STEP } from "./objects/cards.js";
import { cardBack, cardFace, signature } from "./pictures.js";
import { Renderer } from "./renderer.js";
import { buildScene, compose, pick } from "./scene.js";

const GROUND = [0x0b / 255, 0x1f / 255, 0x19 / 255];
const STIFF = 88, DAMP = 15.5; // the spring that turns the table: about half a second for one card
const SHARPNESS = [1, 0.8, 0.64, 0.5]; // what to fall back through on a slower graphics chip
// Once nothing moves, this many pictures are averaged, each shifted by part of a pixel, for smooth edges.
const SHIFTS = [[0, 0], [0.25, -0.17], [-0.25, 0.17], [0.38, 0.39], [-0.38, -0.39], [-0.12, -0.28], [0.12, 0.28], [-0.44, 0.06]];

const wrap = (index) => ((index % COUNT) + COUNT) % COUNT;
// The shortest way round from one card to another, in cards.
const apart = (from, to) => { const gap = wrap(to - from); return gap > COUNT / 2 ? gap - COUNT : gap; };
const pop = (t) => (t >= 1 ? 1 : 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2);

// Draws the card table on a canvas and lets people turn it. `place` says where the front card should be on the
// canvas, `still` leaves out all movement that isn't a drag, and `settled` skips the opening, for someone coming back.
// `onTick` is called every time the table turns by half a card.
export async function createStage({ canvas, surface, place, cards, active, name, roman, still, settled, onTurn, onTick, onLost }) {
  // Without a graphics chip this would be far too slow, and the flat card is the better choice.
  const renderer = new Renderer(canvas, { failIfMajorPerformanceCaveat: true });
  if (renderer.software()) throw new Error("There is no graphics chip to draw the table with");
  const { mesh, groups } = await buildScene();
  renderer.setMesh(mesh);
  for (let wait = 0; !renderer.ready() && wait < 200; wait += 1) await new Promise((resolve) => { setTimeout(resolve, 30); });
  renderer.check();

  // Only the first family is ours; the rest are fallbacks that may not exist on this computer.
  await document.fonts.load(`40px ${roman.split(",")[0]}`).catch(() => {});
  const faces = [];
  const risenAt = [];
  const face = async (index) => { faces[index] = renderer.picture(await cardFace({ ...cards[index], roman })); };
  const [reverse] = await Promise.all([cardBack().then((back) => renderer.picture(back)), face(active)]);
  const engraved = renderer.picture(signature({ name, roman }), renderer.gl.REPEAT);

  const state = {
    front: active, turn: active * STEP, target: active * STEP, speed: 0,
    lean: [0, 0], leanTo: [0, 0], hover: null, lift: Array(COUNT).fill(0),
  };
  let held = null, last = 0, running = false, visible = true, stopped = false, slow = 0, level = 0, calm = 0, passed = active * 2;
  risenAt[active] = -Infinity;

  // `calm` counts the pictures since anything last moved.
  function draw(now) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const pixels = calm ? clamp(devicePixelRatio, 2, 3) : clamp(devicePixelRatio, 1.5, 2) * SHARPNESS[level];
    renderer.resize(Math.round(width * pixels), Math.round(height * pixels));
    const { card, fade } = place(), [right, down] = SHIFTS[Math.max(0, calm - 1)];
    const at = state.turn / STEP;
    renderer.render(compose(groups, {
      width, height, pixels, fade, card: { ...card, x: card.x + right / pixels, y: card.y + down / pixels },
      turn: state.turn, lean: state.lean, faces, reverse, signature: engraved, ground: GROUND, lift: state.lift,
      forward: Array.from({ length: COUNT }, (_, i) => { const near = clamp(1 - Math.abs(apart(at, i)) * 1.15); return near * near * (3 - 2 * near); }),
      risen: Array.from({ length: COUNT }, (_, i) => (risenAt[i] === undefined ? 0 : pop(clamp((now - risenAt[i]) / 560)))),
    }), Math.max(1, calm));
  }

  // One step of movement. Says whether anything is still moving.
  function step(now, seconds) {
    if (still && !held) Object.assign(state, { turn: state.target, speed: 0 });
    else if (!held) {
      state.speed += ((state.target - state.turn) * STIFF - state.speed * DAMP) * seconds;
      state.turn += state.speed * seconds;
      if (Math.abs(state.target - state.turn) < 2e-4 && Math.abs(state.speed) < 2e-3) Object.assign(state, { turn: state.target, speed: 0 });
    }
    let moving = Boolean(held) || state.turn !== state.target;
    const follow = (value, wanted, pace) => {
      const next = value + (wanted - value) * (1 - Math.exp(-pace * seconds));
      if (Math.abs(wanted - next) < 1e-3) return wanted;
      moving = true;
      return next;
    };
    state.lean = state.lean.map((value, i) => follow(value, state.leanTo[i], 7));
    state.lift = state.lift.map((value, i) => follow(value, i === state.hover ? 0.16 : 0, 16));
    return moving || risenAt.some((from) => now - from < 600);
  }

  function tick(now) {
    if (stopped) return;
    const gap = now - last;
    last = now;
    const moving = step(now, clamp(gap / 1000, 0, 1 / 30));
    const half = Math.round((state.turn / STEP) * 2);
    if (half !== passed) { passed = half; onTick(); }
    // Ease off if the pictures can't keep up.
    if (moving && !calm) slow = gap > 26 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 9 && level < SHARPNESS.length - 1) { level += 1; slow = 0; }
    calm = moving ? 0 : calm + 1;
    draw(now);
    running = visible && (moving || calm < (level > 1 ? 4 : SHIFTS.length));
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

  function turnTo(index) {
    if (index === state.front) return;
    state.target += apart(state.front, index) * STEP;
    state.front = index;
    wake();
  }

  // --- the pointer
  const spot = (event) => { const { left, top } = canvas.getBoundingClientRect(); return [event.clientX - left, event.clientY - top]; };
  const under = (event) => {
    const { width, height } = canvas.getBoundingClientRect();
    return pick({ width, height, ...place(), turn: state.turn, lean: state.lean, front: state.front }, spot(event));
  };

  const events = {
    pointerdown(event) {
      if (event.button || held) return;
      held = { id: event.pointerId, x: event.clientX, y: event.clientY, turn: state.turn, dragging: false, at: event.timeStamp };
    },
    pointermove(event) {
      if (held?.id === event.pointerId) {
        if (event.pointerType === "mouse" && !event.buttons) return events.pointerup(event);
        const across = event.clientX - held.x;
        if (!held.dragging) {
          if (Math.abs(across) < 6 || Math.abs(across) < Math.abs(event.clientY - held.y)) return;
          held.dragging = true;
          held.x = event.clientX;
          held.turn = state.turn;
          surface.setPointerCapture(event.pointerId);
          surface.dataset.held = "";
          state.hover = null;
          state.speed = 0;
        }
        const turn = held.turn - ((event.clientX - held.x) / (place().card.width * 0.92)) * STEP;
        const seconds = (event.timeStamp - held.at) / 1000;
        if (seconds > 0) state.speed = 0.5 * state.speed + 0.5 * ((turn - state.turn) / seconds);
        state.turn = turn;
        held.at = event.timeStamp;
        return wake();
      }
      if (event.pointerType !== "mouse" || still) return;
      const { width, height } = canvas.getBoundingClientRect();
      const [x, y] = spot(event);
      state.leanTo = [clamp((x / width) * 2 - 1, -1, 1), clamp((y / height) * 2 - 1, -1, 1)];
      const over = under(event);
      state.hover = over === state.front ? null : over;
      surface.dataset.over = over === null ? "" : "card";
      wake();
    },
    pointerup(event) {
      if (held?.id !== event.pointerId) return;
      const { dragging, at } = held;
      held = null;
      delete surface.dataset.held;
      if (!dragging) return;
      surface.dataset.dragged = "";
      // Let it run on as far as it was thrown, then stop at the nearest card.
      const thrown = !still && event.type === "pointerup" && event.timeStamp - at < 90 ? clamp(state.speed * 0.2, -3 * STEP, 3 * STEP) : 0;
      const stop = Math.round((state.turn + thrown) / STEP);
      state.speed = clamp(state.speed, -9, 9);
      state.target = stop * STEP;
      state.front = wrap(stop);
      onTurn(state.front);
      wake();
    },
    pointercancel(event) { events.pointerup(event); },
    pointerleave() { Object.assign(state, { leanTo: [0, 0], hover: null }); wake(); },
    click(event) {
      // The click that ends a drag isn't a click on a card.
      if ("dragged" in surface.dataset) {
        delete surface.dataset.dragged;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const over = event.target.closest("a") ? null : under(event);
      if (over !== null) onTurn(over);
    },
  };
  for (const [type, act] of Object.entries(events)) surface.addEventListener(type, act, type === "click");

  // Phones take the graphics away from pages in the background. Asking for them back lets the page start again.
  const lost = (event) => { event.preventDefault(); stop(true); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  const sized = new ResizeObserver(wake);
  sized.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  seen.observe(canvas);

  function stop(alreadyLost = false) {
    if (stopped) return;
    stopped = true;
    for (const [type, act] of Object.entries(events)) surface.removeEventListener(type, act, type === "click");
    canvas.removeEventListener("webglcontextlost", lost);
    sized.disconnect();
    seen.disconnect();
    if (!alreadyLost) renderer.dispose();
  }

  // The front card is ready, so show it, then let the others rise from the table one after the other.
  draw(performance.now());
  (async () => {
    const opened = performance.now() + 250;
    const order = Array.from({ length: COUNT }, (_, i) => i).filter((i) => i !== active).sort((a, b) => Math.abs(apart(active, a)) - Math.abs(apart(active, b)));
    for (const [place_, index] of order.entries()) {
      await face(index);
      if (stopped) return;
      risenAt[index] = still || settled ? -Infinity : Math.max(performance.now(), opened + place_ * 70);
      wake();
    }
  })();

  return { turnTo, stop };
}
