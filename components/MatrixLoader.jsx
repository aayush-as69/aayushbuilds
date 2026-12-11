"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/*
 * Matrix-inspired terminal boot overlay.
 *
 * Designed as a fast, deliberate signature intro rather than a blocker:
 * - Plays once per browser session (sessionStorage), never on back-navigation or deep hashes.
 * - Skipped immediately under prefers-reduced-motion or data-saver mode.
 * - Capped canvas DPR/FPS with fewer columns on narrow/low-power devices and
 *   clean text-only fallback if 2D canvas is unavailable.
 * - Keyboard-accessible Skip Intro button + Escape key support.
 */

const GLYPHS =
  "0123456789ABCDEF<>[]{}/\\|=+*アイウエオカキクケコ";

const BOOT_LINES = [
  "INITIALIZING ENVIRONMENT...",
  "VERIFYING TRUST BOUNDARIES...",
  "MOUNTING CASE STUDIES...",
  "READY",
];

const DURATION_DESKTOP = 950;
const DURATION_COMPACT = 700;
const FPS_DESKTOP = 24;
const FPS_COMPACT = 16;

export default function MatrixLoader() {
  const [phase, setPhase] = useState("visible"); // visible -> exiting -> done
  const [pct, setPct] = useState(0);
  const canvasRef = useRef(null);
  const timersRef = useRef([]);
  const rafRef = useRef(0);
  const startedExitRef = useRef(false);

  const completeBoot = useCallback((fast = false) => {
    if (startedExitRef.current) return;
    startedExitRef.current = true;
    setPct(100);
    setPhase("exiting");

    const fadeMs = fast ? 180 : 320;
    const t = setTimeout(() => {
      document.body.classList.remove("booting");
      window.dispatchEvent(new Event("ab:booted"));
      setPhase("done");
    }, fadeMs);
    timersRef.current.push(t);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean(navigator.connection?.saveData);
    let booted = false;
    try {
      booted = sessionStorage.getItem("ab:booted") === "1";
    } catch {
      booted = false;
    }

    const skip =
      reduced ||
      saveData ||
      booted ||
      document.documentElement.classList.contains("boot-skip");

    if (skip) {
      document.body.classList.remove("booting");
      setPhase("done");
      window.dispatchEvent(new Event("ab:booted"));
      return undefined;
    }

    document.body.classList.add("booting");
    try {
      sessionStorage.setItem("ab:booted", "1");
    } catch {
      // Storage unavailable (private mode) — intro still stays bounded.
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        completeBoot(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const narrow = window.innerWidth < 640;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 2;
    const compact = narrow || lowPower;
    const duration = compact ? DURATION_COMPACT : DURATION_DESKTOP;
    const fps = compact ? FPS_COMPACT : FPS_DESKTOP;
    const tails = compact ? 2 : 3;
    const start = performance.now();

    const uiTimer = setInterval(() => {
      const nextPct = Math.min(
        100,
        Math.round(((performance.now() - start) / duration) * 100)
      );
      setPct(nextPct);
      if (nextPct >= 100) clearInterval(uiTimer);
    }, 70);
    timersRef.current.push(uiTimer);

    const fallbackStop = setTimeout(() => completeBoot(false), duration + 160);
    timersRef.current.push(fallbackStop);

    const canvas = canvasRef.current;
    let ctx = null;
    if (canvas?.getContext) {
      try {
        ctx = canvas.getContext("2d");
      } catch {
        ctx = null;
      }
    }

    const colWidth = compact ? 28 : 20;
    let columns = [];

    const setupCanvas = () => {
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1 : 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#090B0A";
      ctx.fillRect(0, 0, w, h);
      const count = Math.ceil(w / colWidth);
      columns = Array.from({ length: count }, (_, i) => ({
        x: i * colWidth,
        y: Math.random() * -h * 0.4,
        speed: 85 + Math.random() * 95,
        gap: 14 + Math.floor(Math.random() * 5),
      }));
    };

    setupCanvas();
    window.addEventListener("resize", setupCanvas);

    const font =
      '12px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    let last = 0;
    let cancelled = false;

    const tick = (ts) => {
      if (cancelled || startedExitRef.current) return;
      rafRef.current = requestAnimationFrame(tick);

      if (document.hidden) {
        last = ts;
        return;
      }
      if (ts - last < 1000 / fps) return;
      last = ts;

      if (ctx) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.fillStyle = "rgba(9, 11, 10, 0.18)";
        ctx.fillRect(0, 0, w, h);
        ctx.font = font;

        for (const col of columns) {
          if (Math.random() > 0.78) continue;
          col.y += col.speed / fps;
          if (col.y > h + 60 && Math.random() > 0.98) {
            col.y = Math.random() * -h * 0.35;
          }
          if (col.y < 0) continue;

          ctx.fillStyle = "rgba(57, 217, 138, 0.78)";
          ctx.fillText(
            GLYPHS[(Math.random() * GLYPHS.length) | 0],
            col.x,
            col.y
          );
          ctx.fillStyle = "rgba(124, 201, 160, 0.28)";
          for (let t = 1; t <= tails; t += 1) {
            ctx.fillText(
              GLYPHS[(Math.random() * GLYPHS.length) | 0],
              col.x,
              col.y - col.gap * t
            );
          }
        }
      }

      if (ts - start >= duration) {
        completeBoot(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach(clearTimeout);
      timersRef.current.forEach(clearInterval);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", setupCanvas);
      document.body.classList.remove("booting");
    };
  }, [completeBoot]);

  if (phase === "done") return null;

  const statusIndex = Math.min(
    BOOT_LINES.length - 1,
    Math.floor((pct / 100) * BOOT_LINES.length)
  );

  return (
    <div
      className={`matrix-overlay no-print fixed inset-0 z-[100] flex items-center justify-center bg-bg transition-opacity duration-300 ease-out ${
        phase === "exiting" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
      data-testid="matrix-loader"
    >
      <span className="sr-only">
        Loading AayushBuilds — initializing environment
      </span>

      {phase === "visible" ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 68% at 50% 48%, rgba(9,11,10,0.2) 0%, rgba(9,11,10,0.72) 100%)",
        }}
      />

      <div
        className={`relative flex flex-col items-center px-6 text-center transition-all duration-300 ${
          phase === "exiting" ? "translate-y-1.5 opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center gap-2 rounded-md border border-line bg-surface2 px-3 py-1.5 font-mono text-sm text-accent">
          <span aria-hidden="true">A/&gt;</span>
        </div>
        <p className="mt-5 font-mono text-base tracking-[0.36em] text-ink sm:text-lg">
          AAYUSHBUILDS
        </p>

        <div className="mt-6 h-[2px] w-52 overflow-hidden rounded-full bg-surface2">
          <div
            className="h-full bg-accent transition-[width] duration-100 ease-linear"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="mt-3.5 h-4 font-mono text-[11px] tracking-[0.16em] text-mute">
          {BOOT_LINES[statusIndex]}
        </p>
      </div>

      <button
        type="button"
        onClick={() => completeBoot(true)}
        className="absolute bottom-6 right-6 inline-flex min-h-[42px] items-center rounded-lg border border-accent-border bg-surface px-4 py-2 font-mono text-xs text-ink transition-colors hover:border-accent hover:text-accent"
      >
        Skip intro
      </button>
    </div>
  );
}
