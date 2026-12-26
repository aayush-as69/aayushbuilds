import { footAt, STEP } from "../objects/cards.js";
import { chain, move, turnY } from "../math.js";
import { facing, glassFor } from "./scene.js";
import { createWeather, FIELDS } from "./weather.js";

// The same snow for browsers that can't draw the table live, drawn over its picture. Nothing hides a flake here, so
// the ones that would be behind the cards are left out.
export function createPlain({ canvas, seat, place, front, still, snowing = true }) {
  const paper = canvas.getContext("2d");
  if (!paper) return null;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const weather = createWeather(small ? { inside: 90, spare: 140, outside: 80 } : { inside: 150, spare: 200, outside: 150 });

  // One soft dot and one crystal, drawn once and then stamped.
  const stamp = (draw) => { const sheet = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), ctx = sheet.getContext("2d"); ctx.translate(32, 32); draw(ctx); return sheet; };
  const dot = stamp((ctx) => {
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
    for (const [at, solid] of [[0, 1], [0.3, 0.72], [0.6, 0.27], [1, 0]]) light.addColorStop(at, `rgb(232 244 255 / ${solid})`);
    ctx.fillStyle = light;
    ctx.fillRect(-32, -32, 64, 64);
  });
  const crystal = stamp((ctx) => {
    Object.assign(ctx, { strokeStyle: "#eaf5ff", lineWidth: 3, lineCap: "round" });
    for (let i = 0; i < 6; i += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -28);
      for (const [at, long] of [[11, 7], [19, 5]]) { ctx.moveTo(-long, -at - long); ctx.lineTo(0, -at); ctx.lineTo(long, -at - long); }
      ctx.stroke();
    }
  });

  let last = 0, running = false, visible = true, stopped = false, falling = snowing;

  function draw() {
    const all = canvas.getBoundingClientRect(), box = seat.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio);
    if (!all.width || !box.width) return;
    const size = [Math.round(all.width * ratio), Math.round(all.height * ratio)];
    if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;
    const { card, room, quiet: words } = place(), { view, zoom } = facing({ width: box.width, height: box.height, card, lean: [0, 0] });
    weather.fit(glassFor(room));
    const sheet = { x: (box.left - all.left) * ratio, y: (box.top - all.top) * ratio, width: box.width * ratio, height: box.height * ratio };
    const { behind, front: near } = weather.place({ view, sheet, size, zoom: zoom * ratio, ratio, words }), { air } = weather;
    paper.clearRect(0, 0, ...size);
    for (let i = 0; i < behind + near; i += 1) {
      const [x, y, far, wide, solid, spin, shape] = air.subarray(i * FIELDS, (i + 1) * FIELDS);
      if (far > 20.6 && far < 34) continue;
      paper.globalAlpha = solid;
      if (shape) { paper.save(); paper.translate(x, y); paper.rotate(spin); paper.drawImage(crystal, -wide / 2, -wide / 2, wide, wide); paper.restore(); } else paper.drawImage(dot, x - wide / 2, y - wide / 2, wide, wide);
    }
    // The picture of the table trembles with the storm.
    const tremble = still ? 0 : Math.max(0, weather.storm - 0.55) * 7;
    seat.parentElement.style.setProperty("--tremble", tremble ? `${(Math.sin(weather.time * 97) * tremble).toFixed(1)}px` : "0px");
  }

  function tick(now) {
    if (stopped) return;
    const seconds = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    const moving = !still && (falling || weather.storm > 0);
    weather.step(seconds, { moving });
    draw();
    running = visible && moving;
    if (running) requestAnimationFrame(tick);
  }
  function wake() {
    if (running || stopped || !visible) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  if (still) weather.settle(4);
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  seen.observe(canvas);
  const sized = new ResizeObserver(wake);
  sized.observe(canvas);
  return {
    shake(force = 1) { if (!still) { weather.shake(force); wake(); } },
    spill(box, count) { if (!still) { weather.spill(box, count); wake(); } },
    snowing(next) { falling = next; wake(); },
    flurry() { if (!still && falling) { weather.shed(chain(footAt(turnY(-front() * STEP), front(), 1), move(0, 0.16, 0)), 30); wake(); } },
    stop() { stopped = true; seen.disconnect(); sized.disconnect(); },
  };
}
