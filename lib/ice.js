// Splinters of ice behind the pointer, on computers only. They fall a little way, turn and are gone within a second.
const MOST = 70;

export function trail() {
  const canvas = Object.assign(document.createElement("canvas"), { ariaHidden: "true" });
  canvas.style.cssText = "position:fixed;z-index:3;inset:0;width:100%;height:100%;pointer-events:none";
  const paper = canvas.getContext("2d");
  if (!paper) return () => {};
  document.body.append(canvas);
  let bits = [], before = null, last = 0, running = false;

  function fit() {
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    paper.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function frame(now) {
    const seconds = Math.min(0.04, (now - last) / 1000);
    last = now;
    paper.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter((bit) => bit.life > 0);
    for (const bit of bits) {
      bit.life -= seconds / bit.long;
      bit.vy += 90 * seconds;
      bit.x += bit.vx * seconds;
      bit.y += bit.vy * seconds;
      bit.turn += bit.rate * seconds;
      const c = Math.cos(bit.turn) * bit.size, s = Math.sin(bit.turn) * bit.size;
      paper.globalAlpha = Math.max(0, bit.life) ** 0.8;
      for (const [light, wide] of [[bit.pale, 0.42], [bit.deep, -0.42]]) {
        paper.fillStyle = light;
        paper.beginPath();
        paper.moveTo(bit.x + c, bit.y + s);
        paper.lineTo(bit.x - s * wide, bit.y + c * wide);
        paper.lineTo(bit.x - c, bit.y - s);
        paper.fill();
      }
    }
    running = bits.length > 0;
    if (running) requestAnimationFrame(frame);
  }

  function move({ clientX: x, clientY: y, pointerType, target }) {
    if (pointerType !== "mouse" || document.documentElement.hasAttribute("data-calm")) return;
    const far = before ? Math.hypot(x - before.x, y - before.y) : 0;
    if (before && far < 9) return;
    const dark = target.closest?.(".band, .site-header, #contact, .site-footer") || document.documentElement.dataset.theme === "dark";
    for (let i = 0; i < Math.min(3, far / 16) && bits.length < MOST; i += 1) {
      const back = Math.random();
      bits.push({
        x: x + (before.x - x) * back + Math.random() * 6 - 3, y: y + (before.y - y) * back + Math.random() * 6 - 3,
        vx: (x - before.x) * 0.9 + Math.random() * 36 - 18, vy: (y - before.y) * 0.5 + Math.random() * 20 - 6,
        size: 1.8 + Math.random() * 3.4, turn: Math.random() * 6, rate: Math.random() * 7 - 3.5, life: 1, long: 0.5 + Math.random() * 0.45,
        pale: dark ? "#f3faff" : "#a8d2f2", deep: dark ? "#8dc3ee" : "#4f91c9",
      });
    }
    before = { x, y };
    if (!running && bits.length) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }

  fit();
  addEventListener("resize", fit);
  addEventListener("pointermove", move, { passive: true });
  return () => {
    removeEventListener("resize", fit);
    removeEventListener("pointermove", move);
    bits = [];
    canvas.remove();
  };
}
