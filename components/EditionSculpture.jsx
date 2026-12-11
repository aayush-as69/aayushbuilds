"use client";

import { useEffect, useRef } from "react";

function solid(sides, layers, offset = 0) {
  const rings = layers.map(([height, radius, twist = 0]) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = offset + twist + i * Math.PI * 2 / sides;
      return [radius * Math.cos(angle), height, radius * Math.sin(angle)];
    })
  );
  const faces = [rings[0], rings.at(-1)];
  for (let row = 1; row < rings.length; row++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([rings[row - 1][i], rings[row - 1][j], rings[row][j], rings[row][i]]);
    }
  }
  return faces;
}

const sculptures = {
  brandguard: solid(8, [[-.85, .18], [-.24, .78], [.52, .78], [.8, .38]], Math.PI / 8),
  handover: [-.52, 0, .52].flatMap((y, i) =>
    solid(4, [[y - .09, .86], [y + .09, .86]], Math.PI / 4 + i * .16)),
  flowforge: solid(4, [[-.84, .44], [-.28, .73, .35], [.28, .73, .8], [.84, .44, 1.18]])
};

function render(ctx, faces, yaw, pitch) {
  const { width, height } = ctx.canvas;
  const scale = Math.min(width, height) * .44;
  const rotated = faces.map(face => face.map(([x, y, z]) => {
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [x * Math.cos(yaw) + z * Math.sin(yaw),
      y * Math.cos(pitch) - depth * Math.sin(pitch),
      y * Math.sin(pitch) + depth * Math.cos(pitch)];
  }));
  const depthOf = face => face.reduce((sum, point) => sum + point[2], 0) / face.length;
  rotated.sort((a, b) => depthOf(a) - depthOf(b));
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = Math.max(1, scale * .012);
  ctx.lineJoin = "round";
  for (const face of rotated) {
    const [a, b, c] = face;
    const u = b.map((value, i) => value - a[i]);
    const v = c.map((value, i) => value - a[i]);
    const n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    const light = Math.abs((-.45*n[0] + .78*n[1] + .43*n[2]) / (Math.hypot(...n) || 1));
    ctx.beginPath();
    face.forEach(([x, y, z], i) => {
      const perspective = scale * 4 / (4 - z);
      ctx[i ? "lineTo" : "moveTo"](width / 2 + x * perspective, height / 2 - y * perspective);
    });
    ctx.closePath();
    ctx.fillStyle = "hsl(42 38% " + (30 + light * 53) + "%)";
    ctx.fill();
    ctx.strokeStyle = "#eedfb9";
    ctx.stroke();
  }
}

export default function EditionSculpture({ slug, stage }) {
  const canvas = useRef(null);
  useEffect(() => {
    const node = canvas.current;
    const surface = stage.current;
    const ctx = node.getContext("2d");
    if (!ctx || !surface || !sculptures[slug]) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let yaw = -.8, pitch = .28, targetYaw = -.36, targetPitch = .22;
    function draw() {
      cancelAnimationFrame(frame);
      yaw += (targetYaw - yaw) * .13;
      pitch += (targetPitch - pitch) * .13;
      render(ctx, sculptures[slug], yaw, pitch);
      node.style.opacity = "1";
      if (Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > .002) {
        frame = requestAnimationFrame(draw);
      }
    }
    function rest() {
      targetYaw = -.36;
      targetPitch = .22;
      if (motion.matches) { yaw = targetYaw; pitch = targetPitch; }
      draw();
    }
    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.max(1, Math.round(node.clientWidth * ratio));
      node.height = Math.max(1, Math.round(node.clientHeight * ratio));
      rest();
    }
    function move(event) {
      if (motion.matches || event.pointerType === "touch") return;
      const box = surface.getBoundingClientRect();
      targetYaw = -.36 + ((event.clientX - box.left) / box.width - .5) * 1.6;
      targetPitch = .22 + ((event.clientY - box.top) / box.height - .5) * .65;
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    motion.addEventListener("change", rest);
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", rest);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", rest);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", rest);
    };
  }, [slug, stage]);
  return <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "var(--cloth)", opacity: 0, pointerEvents: "none" }} />;
}
