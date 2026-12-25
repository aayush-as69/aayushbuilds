"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import { numeral } from "@/data/cards";
import { play } from "@/lib/sound";
import styles from "./Collection.module.css";

// These outlive the component, so coming back from a project finds the table where it was left.
let lastActive = 0;
let opened = false;

// The project cards. They start as one flat card, which is all that is needed without JavaScript or 3D graphics.
// Where the browser can draw it, that card turns out to be standing on a table with all the others.
export default function Collection({ cards, signature }) {
  const [active, setActive] = useState(lastActive);
  const [view, setView] = useState("flat");
  const [from, setFrom] = useState(null);
  const canvas = useRef(null);
  const surface = useRef(null);
  const flat = useRef(null);
  const stage = useRef(null);
  const current = cards[active];

  useEffect(() => { lastActive = active; stage.current?.turnTo(active); }, [active]);

  useEffect(() => {
    let left = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = matchMedia("(min-width: 1000px)");

    async function open() {
      const { createStage } = await import("@/lib/clockwork/stage");
      if (left) return;
      const made = await createStage({
        canvas: canvas.current, surface: surface.current, active: lastActive, still, settled: opened,
        cards: cards.map(({ slug, name }, index) => ({ slug, name, numeral: numeral(index + 1) })),
        name: signature,
        roman: getComputedStyle(document.documentElement).getPropertyValue("--font-card"),
        place() {
          const card = flat.current.getBoundingClientRect(), box = canvas.current.getBoundingClientRect();
          return {
            card: { x: card.left + card.width / 2 - box.left, y: card.top + card.height / 2 - box.top, width: card.width },
            // Fades out under the words beside it, and under the caption.
            fade: wide.matches ? [Math.min(0.24, 190 / box.width), 0, 0.1, 0.34] : [0, 0, 0.05, 0.36],
          };
        },
        onTurn: setActive,
        onTick: () => play("tick"),
        onLost() { stage.current = null; setView("flat"); },
      });
      if (left) return made.stop();
      stage.current = made;
      opened = true;
      made.turnTo(lastActive);
      setView("table");
    }

    // Without 3D graphics the flat card simply stays.
    const tryOpening = () => { open().catch(() => {}); };
    const start = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
    const waiting = start(tryOpening, { timeout: 1500 });
    const drawing = canvas.current;
    drawing.addEventListener("webglcontextrestored", tryOpening);
    return () => {
      left = true;
      window.cancelIdleCallback?.(waiting);
      drawing.removeEventListener("webglcontextrestored", tryOpening);
      stage.current?.stop();
      stage.current = null;
    };
  }, [cards, signature]);

  function turn(steps) {
    setFrom(steps > 0 ? "180deg" : "-180deg");
    setActive((active + steps + cards.length) % cards.length);
  }

  return (
    <section className={styles.collection} data-view={view} aria-label="Project cards">
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <div ref={surface} className={styles.surface}>
        <div ref={flat} className={styles.flat} data-card={current.slug} aria-hidden="true">
          <div key={current.slug} className={styles.sides} style={from ? { "--from": from } : undefined}>
            <Engraving slug={current.slug} name={current.name} number={numeral(active + 1)} />
            <img className={styles.back} src="/cards/back.svg" alt="" loading="lazy" />
          </div>
        </div>
        {/* Lets a click or tap open the front card. Keyboards and screen readers get the link below. */}
        <Link className={styles.open} href={`/projects/${current.slug}`} tabIndex={-1} aria-hidden="true" draggable={false} />
      </div>
      <div className={styles.caption}>
        <button type="button" aria-label="Previous project" onClick={() => turn(-1)}><Arrow direction="left" /></button>
        <p aria-live="polite"><Link href={`/projects/${current.slug}`}>{current.name}</Link> <span>{current.tagline}</span></p>
        <button type="button" aria-label="Next project" onClick={() => turn(1)}><Arrow direction="right" /></button>
      </div>
    </section>
  );
}
