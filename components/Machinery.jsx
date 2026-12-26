"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { numeral } from "@/data/cards";
import { play } from "@/lib/sound";
import { useStill } from "@/lib/still";
import styles from "./Machinery.module.css";

// The card table in pieces. Until it can be drawn live, and wherever it can't, there is a picture of it. `places` is where
// the numbers go on that picture, and `children` are the words beside it.
export default function Machinery({ cards, name, pieces, places, triangles, children }) {
  const [live, setLive] = useState(false);
  const [wires, setWires] = useState(false);
  const still = useStill();
  const canvas = useRef(null), surface = useRef(null), slider = useRef(null), count = useRef(null), machine = useRef(null);

  useEffect(() => {
    let left = false;
    const marks = surface.current.querySelectorAll("[data-piece]"), drawnOn = canvas.current;

    async function open() {
      const { createMachine } = await import("@/lib/clockwork/machine");
      if (left) return;
      const made = await createMachine({
        canvas: drawnOn, surface: surface.current, cards, name, still,
        roman: getComputedStyle(document.documentElement).getPropertyValue("--font-card"),
        onMove(apart, pins) {
          if (slider.current && document.activeElement !== slider.current) slider.current.value = Math.round(apart * 100);
          const shown = Math.max(0, apart * 3 - 2);
          surface.current.style.setProperty("--shown", shown);
          surface.current.toggleAttribute("data-whole", shown < 0.2);
          for (const mark of marks) Object.assign(mark.style, { left: `${pins[mark.dataset.piece].x}%`, top: `${pins[mark.dataset.piece].y}%` });
        },
        onDraw(times) { if (count.current) count.current.textContent = times.toLocaleString("en-IN"); },
        onTick: () => play("tick"),
        onLost() { machine.current = null; setLive(false); setWires(false); },
      });
      if (left) return made.stop();
      machine.current = made;
      setLive(true);
    }

    const start = () => { open().catch(() => {}); };
    const waiting = (window.requestIdleCallback ?? ((run) => setTimeout(run, 200)))(start, { timeout: 1500 });
    drawnOn.addEventListener("webglcontextrestored", start);
    return () => {
      left = true;
      window.cancelIdleCallback?.(waiting);
      drawnOn.removeEventListener("webglcontextrestored", start);
      machine.current?.stop();
      machine.current = null;
      setLive(false);
      setWires(false);
    };
  }, [cards, name, still]);

  return (
    <div className={`shell ${styles.bench}`} data-live={live || undefined}>
      <div className={styles.words}>{children}</div>
      <div ref={surface} className={styles.surface}>
        <picture>
          <source type="image/avif" srcSet="/machinery.avif" />
          <img src="/machinery.webp" alt="The card table in pieces, one above the other: twelve cards, the dial, the band with my name, the big gear with its crank, and the drum." width={1230} height={1680} fetchPriority="high" />
        </picture>
        {/* A canvas that was drawn on once can't be started again. */}
        <canvas key={String(still)} ref={canvas} aria-hidden="true" />
        {pieces.map(({ key, name: piece }, index) => (
          <Link key={key} href={`#${key}`} prefetch={false} className={styles.pin} data-piece={key} draggable={false} style={{ left: `${places[key].x}%`, top: `${places[key].y}%` }}>
            <span className={styles.number}>{numeral(index + 1)}</span> <span className={styles.name}>{piece}</span>
          </Link>
        ))}
      </div>
      {live && (
        <div className={styles.controls}>
          <label className={styles.pull}>
            <span>Together</span>
            <input ref={slider} type="range" min="0" max="100" defaultValue="100" aria-label="Pull it apart" onChange={(event) => machine.current?.pull(event.target.value / 100)} />
            <span>Apart</span>
          </label>
          <button type="button" className={styles.button} onClick={() => machine.current?.turn()}>Turn it</button>
          <button type="button" className={styles.button} aria-pressed={wires} onClick={() => { setWires(!wires); machine.current?.wires(!wires); }}>Show the wires</button>
          <p className={styles.count}>{triangles} triangles, drawn <span ref={count}>1</span> times since you opened this page. Let go, and it stops counting.</p>
        </div>
      )}
    </div>
  );
}
