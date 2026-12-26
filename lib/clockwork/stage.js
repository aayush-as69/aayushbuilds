import { clamp, turnY } from "./math.js";
import { COUNT, STEP } from "./objects/cards.js";
import { cardBack, cardFace, signature } from "./pictures.js";
import { Renderer } from "./renderer.js";
import { buildScene, compose, onTop, pick } from "./scene.js";

const GROUND = [0x0b / 255, 0x1f / 255, 0x19 / 255];
const STIFF = 88, DAMP = 15.5; // the spring that turns the table: about half a second for one card
const SHARPNESS = [1, 0.8, 0.64, 0.5]; // what to fall back through on a slower graphics chip
// Once nothing moves, this many pictures are averaged, each shifted by part of a pixel, for smooth edges.
const SHIFTS = [[0, 0], [0.25, -0.17], [-0.25, 0.17], [0.38, 0.39], [-0.38, -0.39], [-0.12, -0.28], [0.12, 0.28], [-0.44, 0.06]];

const wrap = (index) => ((index % COUNT) + COUNT) % COUNT;
// The shortest way round from one card to another, in cards.
const apart = (from, to) => { const gap = wrap(to - from); return gap > COUNT / 2 ? gap - COUNT : gap; };
const range = Array.from({ length: COUNT }, (_, i) => i);

// Draws the card table on a canvas and lets people turn it. `place` says where the front card should be on the canvas
// and `front` which one it is. `still` leaves out all movement that isn't a drag, and `greet` gives the table a small
// push, so that people see it turns. `onTick` is called every time it turns by half a card. In winter the canvas is
// larger than the table, which then has its place at `seat`, and snow falls on it as long as `snowing` is true. A `look`
// is a file in lib/clockwork/looks, `own` is what it does over time, and `air` what draws its flat canvases.
export async function createStage({ canvas, seat = canvas, surface, place, cards, front, name, roman, still, greet, winter = false, look = null, own = null, air = null, snowing = true, onTurn, onTick, onCrack, onLost }) {
  const options = { failIfMajorPerformanceCaveat: true, look: look?.paint };
  const cold = winter ? await (await import("./winter/look.js")).createWinter({ canvas, cards, still, options, onCrack }) : null;
  const renderer = cold?.renderer ?? new Renderer(canvas, options);
  // Without a graphics chip this would be far too slow, and the picture of the table is the better choice.
  if (renderer.software()) throw new Error("There is no graphics chip to draw the table with");
  cold?.snowing(snowing);
  const { mesh, groups } = await buildScene(cold?.pieces ?? look?.pieces);
  renderer.setMesh(mesh);
  for (let wait = 0; !renderer.ready() && wait < 200; wait += 1) await new Promise((resolve) => { setTimeout(resolve, 30); });
  renderer.check();
  await cold?.ready();

  // Only the first family is ours; the rest are fallbacks that may not exist on this computer.
  await document.fonts.load(`40px ${roman.split(",")[0]}`).catch(() => {});
  const reverse = renderer.picture(await cardBack(look?.back));
  const engraved = renderer.picture(signature({ name, roman }), renderer.gl.REPEAT);
  const faces = range.map(() => reverse);
  const face = async (index) => { faces[index] = renderer.picture(await cardFace({ ...cards[index], roman })); };
  // Seven cards face the reader. The others can wait.
  const order = [...range].sort((a, b) => Math.abs(apart(front(), a)) - Math.abs(apart(front(), b)));
  await Promise.all(order.slice(0, 7).map(face));

  const active = front();
  const state = {
    front: active, turn: active * STEP, target: active * STEP, push: 0, speed: 0,
    lean: [0, 0], leanTo: [0, 0], hover: null, lift: range.map(() => 0),
  };
  let held = null, last = 0, running = false, visible = true, stopped = false, slow = 0, level = 0, calm = 0, passed = active * 2;
  let before = state.turn, late = 0, finer = 1, usual = 1, stormy = false; // only for the snow
  let lit = false, drawn = 0, nap = 0; // only for a look: is something on the table changing, and when it was last drawn

  const forwards = () => range.map((i) => { const near = clamp(1 - Math.abs(apart(state.turn / STEP, i)) * 1.15); return near * near * (3 - 2 * near); });

  // `calm` counts the pictures since anything last moved.
  function draw() {
    const { left, top, width, height } = seat.getBoundingClientRect();
    if (!width || !height) return;
    const pixels = calm && !lit ? clamp(devicePixelRatio, 2, 3) : clamp(devicePixelRatio, 1.5, 2) * SHARPNESS[level];
    const { card, fade, room, quiet } = place(), [right, down] = SHIFTS[Math.max(0, calm - 1) % SHIFTS.length];
    if (cold) {
      const all = canvas.getBoundingClientRect();
      cold.draw({
        groups, state, faces, signature: engraved, forward: forwards(), card, fade, room, quiet, pixels, ratio: clamp(devicePixelRatio, 1, 2.25) * finer,
        box: { x: left - all.left, y: top - all.top, width, height }, band: all, calm, resting: calm > SHIFTS.length, shift: [right, down],
      });
      return;
    }
    const fresh = renderer.resize(Math.round(width * pixels), Math.round(height * pixels)), forward = forwards();
    // While only its light changes, each picture is averaged with the ones just before it, which keeps the edges smooth.
    renderer.render(compose(groups, {
      width, height, pixels, fade, card: { ...card, x: card.x + right / pixels, y: card.y + down / pixels },
      turn: state.turn, lean: state.lean, faces, reverse, signature: engraved, ground: GROUND, lift: state.lift, forward,
      values: own?.values?.(), parts: look?.parts?.(groups, { table: turnY(-state.turn), turn: state.turn, forward }),
    }), fresh || !calm ? 1 : lit ? 2 : calm);
  }

  // One step of movement. Says whether anything is still moving.
  function step(seconds) {
    const wanted = state.target + state.push;
    if (still && !held) Object.assign(state, { turn: wanted, speed: 0 });
    else if (!held) {
      state.speed += ((wanted - state.turn) * STIFF - state.speed * DAMP) * seconds;
      state.turn += state.speed * seconds;
      if (Math.abs(wanted - state.turn) < 2e-4 && Math.abs(state.speed) < 2e-3) Object.assign(state, { turn: wanted, speed: 0 });
    }
    let moving = Boolean(held) || state.turn !== wanted;
    const follow = (value, wanted, pace) => {
      const next = value + (wanted - value) * (1 - Math.exp(-pace * seconds));
      if (Math.abs(wanted - next) < 1e-3) return wanted;
      moving = true;
      return next;
    };
    state.lean = state.lean.map((value, i) => follow(value, state.leanTo[i], 7));
    state.lift = state.lift.map((value, i) => follow(value, i === state.hover ? 0.16 : 0, 16));
    return moving;
  }

  function tick(now) {
    if (stopped) return;
    const gap = now - last;
    // Falling snow, and whatever else moves around the table, needs no more than sixty pictures a second.
    if ((cold || own) && !held && calm > SHIFTS.length && gap < 13) { requestAnimationFrame(tick); return; }
    last = now;
    const seconds = clamp(gap / 1000, 0, 1 / 30), moving = step(seconds);
    // The snow keeps falling when the table stands still.
    const spin = seconds ? (state.turn - before) / seconds : 0;
    const alive = cold?.step(seconds, { front: state.front, forward: forwards(), spin });
    const asks = own?.step(seconds, { turn: state.turn, front: state.front, forward: forwards(), lift: state.lift, spin }) ?? "", was = lit;
    before = state.turn;
    const half = Math.round((state.turn / STEP) * 2);
    if (half !== passed) { passed = half; onTick(); }
    // Ease off if the pictures can't keep up.
    if (moving && !calm) slow = gap > 26 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 9 && level < SHARPNESS.length - 1) { level += 1; slow = 0; }
    if (alive && !moving) late = gap > 24 && gap < 1000 ? late + 1 : Math.max(0, late - 1);
    if (late > 24 && finer > 0.5) { finer *= 0.8; late = 0; }
    // A storm is more work. Once it is over, the picture is as sharp as it was before.
    if (cold && stormy !== cold.weather.storm > 0) {
      stormy = !stormy;
      if (stormy) usual = finer; else finer = usual;
      late = 0;
    }
    lit = asks === "table";
    // Once the light on it has come to rest, the table is drawn at its finest again.
    calm = moving ? 0 : was && !lit ? 1 : calm + 1;
    const rested = calm > (level > 1 ? 4 : SHIFTS.length), all = moving || cold || !rested;
    if (all || (lit && now - drawn > 30)) { draw(); drawn = now; }
    air?.draw({ ...place(), turn: state.turn, lean: state.lean, front: state.front, lift: state.lift });
    // A number says how many milliseconds a look wants to rest before the next picture.
    clearTimeout(nap);
    if (asks > 0) nap = setTimeout(wake, asks);
    running = visible && Boolean(moving || alive || asks === "table" || asks === "air" || !rested);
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
    cold?.flurry(index);
    own?.turned?.(index);
    wake();
  }

  // Switch the enamel without rebuilding the table. The optional glass is shared by all twelve faces.
  function setChristmas(enabled, image) {
    if (stopped) return;
    renderer.ruby = enabled;
    if (renderer.crystal) renderer.gl.deleteTexture(renderer.crystal);
    renderer.crystal = image ? renderer.picture(image) : null;
    wake();
  }

  // --- the pointer
  const spot = (event) => { const { left, top } = seat.getBoundingClientRect(); return [event.clientX - left, event.clientY - top]; };
  const under = (event) => {
    const { width, height } = seat.getBoundingClientRect();
    return pick({ width, height, ...place(), turn: state.turn, lean: state.lean, front: state.front }, spot(event));
  };

  // Tells the look what the pointer is on: a card, a place on the top of the table, or neither.
  function touch(type, event, card = under(event)) {
    if (!own?.touch) return;
    const { width, height } = seat.getBoundingClientRect(), [x, y] = spot(event);
    own.touch({ type, x, y, card, place: card === null ? onTop({ width, height, ...place(), lean: state.lean }, [x, y]) : null });
  }

  const events = {
    pointerdown(event) {
      if (event.button || held) return;
      touch("press", event);
      if (own?.touch) wake();
      state.push = 0;
      held = { id: event.pointerId, x: event.clientX, y: event.clientY, turn: state.turn, dragging: false, at: event.timeStamp };
    },
    pointermove(event) {
      if (held?.id === event.pointerId) {
        if (event.pointerType === "mouse" && !event.buttons) return events.pointerup(event);
        const across = event.clientX - held.x;
        if (!held.dragging) {
          if (Math.abs(across) < 6 || Math.abs(across) < Math.abs(event.clientY - held.y)) return;
          held.dragging = true;
          own?.steered?.();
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
        // A finger leaves a trail in the frost.
        const over = cold && under(event);
        if (cold && over !== null) cold.touch(over, spot(event));
        return wake();
      }
      if (event.pointerType !== "mouse" || still) return;
      const { width, height } = seat.getBoundingClientRect();
      const [x, y] = spot(event);
      state.leanTo = [clamp((x / width) * 2 - 1, -1, 1), clamp((y / height) * 2 - 1, -1, 1)];
      const over = under(event);
      state.hover = over === state.front ? null : over;
      if (over === null) cold?.leave(); else cold?.touch(over, [x, y]);
      touch("move", event, over);
      surface.dataset.over = over === null ? "" : "card";
      wake();
    },
    pointerup(event) {
      if (held?.id !== event.pointerId) return;
      const { dragging, at } = held;
      held = null;
      if (event.pointerType !== "mouse") cold?.leave();
      delete surface.dataset.held;
      if (!dragging) return;
      surface.dataset.dragged = "";
      // Let it run on as far as it was thrown, then stop at the nearest card.
      const thrown = !still && event.type === "pointerup" && event.timeStamp - at < 90 ? clamp(state.speed * 0.2, -3 * STEP, 3 * STEP) : 0;
      const stop = Math.round((state.turn + thrown) / STEP);
      state.speed = clamp(state.speed, -9, 9);
      state.target = stop * STEP;
      if (wrap(stop) !== state.front) own?.turned?.(wrap(stop));
      state.front = wrap(stop);
      onTurn(state.front);
      wake();
    },
    pointercancel(event) { events.pointerup(event); },
    pointerleave() { cold?.leave(); Object.assign(state, { leanTo: [0, 0], hover: null }); wake(); },
    click(event) {
      // The click that ends a drag isn't a click on a card.
      if ("dragged" in surface.dataset) {
        delete surface.dataset.dragged;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const over = event.target.closest("a") ? null : under(event);
      if (over === null) return;
      own?.steered?.();
      onTurn(over);
    },
  };
  for (const [type, act] of Object.entries(events)) surface.addEventListener(type, act, type === "click");

  // In winter the hand that passes over the picture also moves the air, and with it the snow.
  const sky = cold ? canvas.parentElement : null;
  let hand = null;
  function pass({ clientX, clientY, timeStamp }) {
    const { left, top } = canvas.getBoundingClientRect(), x = clientX - left, y = clientY - top;
    const seconds = hand ? (timeStamp - hand.at) / 1000 : 0;
    if (seconds > 0 && seconds < 0.2) cold.gust(x, y, (x - hand.x) / seconds, (y - hand.y) / seconds);
    hand = { x, y, at: timeStamp };
  }
  sky?.addEventListener("pointermove", pass, { passive: true });

  // Phones take the graphics away from pages in the background. Asking for them back lets the page start again.
  const lost = (event) => { event.preventDefault(); stop(true); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  const sized = new ResizeObserver(wake);
  sized.observe(canvas);
  if (seat !== canvas) sized.observe(seat);
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  seen.observe(canvas);

  function stop(alreadyLost = false) {
    if (stopped) return;
    stopped = true;
    clearTimeout(nap);
    for (const [type, act] of Object.entries(events)) surface.removeEventListener(type, act, type === "click");
    canvas.removeEventListener("webglcontextlost", lost);
    sky?.removeEventListener("pointermove", pass);
    sized.disconnect();
    seen.disconnect();
    if (!alreadyLost) renderer.dispose();
  }

  // The first frame can be visible before React switches the crystal overlay over to WebGL.
  renderer.ruby = Boolean(surface.querySelector("[data-crystal]"));
  draw();
  wake();
  (async () => {
    for (const index of order.slice(7)) if (!stopped) await face(index);
    if (greet && !still) for (const push of [0, 0.34 * STEP, 0]) {
      await new Promise((resolve) => { setTimeout(resolve, 600); });
      if (held || state.target !== active * STEP) break;
      state.push = push;
      wake();
    }
    state.push = 0;
    wake();
  })();

  // What only the snow globe can do.
  const globe = cold && {
    shake(force = 1) { cold.shake(force); wake(); },
    spill(box, count) { cold.spill(box, count); wake(); },
    snowing(next) { cold.snowing(next); wake(); },
  };

  return { turnTo, setChristmas, globe, act() { own?.act?.(); wake(); }, steered() { own?.steered?.(); }, stop };
}
