import { clamp } from "./math.js";
import { COUNT, STEP } from "./objects/cards.js";
import { onTop, pick } from "./scene.js";

// A look where the table can't be drawn live: what moves behind and in front of it, on its picture.
export function createFlat({ own, air, seat, surface, place, front }) {
  let last = 0, running = false, visible = true, stopped = false, shown = front(), nap = 0;
  const range = Array.from({ length: COUNT }, (_, i) => i), lift = range.map(() => 0);
  const state = () => ({ turn: shown * STEP, front: shown, forward: range.map((i) => Number(i === shown)), lift, spin: 0 });

  function tick(now) {
    if (stopped) return;
    // A browser that can't draw the table is often a slow one, so thirty pictures a second have to do.
    if (now - last < 30) { requestAnimationFrame(tick); return; }
    const seconds = clamp((now - last) / 1000, 0, 1 / 30);
    last = now;
    const asks = own.step(seconds, state());
    air.draw({ ...place(), ...state() });
    clearTimeout(nap);
    if (asks > 0) nap = setTimeout(wake, asks);
    running = visible && (asks === "table" || asks === "air");
    if (running) requestAnimationFrame(tick);
  }
  function wake() {
    if (running || stopped || !visible) return;
    running = true;
    last = performance.now() - 34;
    requestAnimationFrame(tick);
  }

  function touch(event) {
    if (!own.touch || (event.type === "pointermove" && event.pointerType !== "mouse")) return;
    const { left, top, width, height } = seat.getBoundingClientRect(), x = event.clientX - left, y = event.clientY - top;
    const options = { width, height, ...place(), ...state() }, card = pick(options, [x, y]);
    own.touch({ type: event.type === "pointerdown" ? "press" : "move", x, y, card, place: card === null ? onTop(options, [x, y]) : null });
    wake();
  }
  const kinds = ["pointerdown", "pointermove"];
  kinds.forEach((kind) => surface.addEventListener(kind, touch));
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  seen.observe(seat);
  const sized = new ResizeObserver(wake);
  sized.observe(seat);
  wake();

  return {
    turnTo(index) { if (index === shown) return; shown = index; own.turned?.(index); wake(); },
    act() { own.act?.(); wake(); },
    steered() { own.steered?.(); },
    stop() { stopped = true; clearTimeout(nap); seen.disconnect(); sized.disconnect(); kinds.forEach((kind) => surface.removeEventListener(kind, touch)); },
  };
}
