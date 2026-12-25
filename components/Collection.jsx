"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useEdition } from "@/components/Editions";
import SeasonalArt, { Crystal, NewYear } from "@/components/SeasonalArt";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import { numeral } from "@/data/cards";
import { play } from "@/lib/sound";
import styles from "./Collection.module.css";

// These outlive the component, so coming back from a project finds the table where it was left.
let lastActive = 0;
let greeted = false;

// The project cards on their table. Everyone gets a picture of it first, and it stays where a browser can't do
// better. Where it can, the same table is then drawn live in exactly the same place, and can be turned by hand.
export default function Collection({ cards, signature }) {
  const { edition } = useEdition();
  const [active, setActive] = useState(lastActive);
  const [view, setView] = useState("picture");
  const [pictures, setPictures] = useState([lastActive]); // the one on show, after the one it fades in over
  const drawings = useRef(null);
  const canvas = useRef(null);
  const surface = useRef(null);
  const front = useRef(null);
  const stage = useRef(null);
  const current = cards[active];

  useEffect(() => {
    if (active !== lastActive) {
      const sound = { christmas: "bell", "new-year": "tick", diwali: "ping", holi: "swish" }[edition];
      if (sound) play(sound);
    }
    lastActive = active;
    stage.current?.turnTo(active);
  }, [active, edition]);

  useEffect(() => {
    if (view === "table" || pictures.at(-1) === active) return undefined;
    let left = false;
    // The same size and kind of file that the browser chose for the one on show.
    const { currentSrc } = drawings.current.querySelector("picture:last-child img");
    const next = Object.assign(new Image(), { src: currentSrc.replace(/[\w-]+(?=\.\w+$)/, cards[active].slug) });
    next.decode().catch(() => {}).then(() => { if (!left) setPictures([pictures.at(-1), active]); });
    return () => { left = true; };
  }, [active, cards, pictures, view]);

  useEffect(() => {
    let left = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = matchMedia("(min-width: 1000px)");

    async function open() {
      const { createStage } = await import("@/lib/clockwork/stage");
      if (left) return;
      const made = await createStage({
        canvas: canvas.current, surface: surface.current, front: () => lastActive, still, greet: !greeted,
        cards: cards.map(({ slug, name }, index) => ({ slug, name, numeral: numeral(index + 1) })),
        name: signature,
        roman: getComputedStyle(document.documentElement).getPropertyValue("--font-card"),
        place() {
          const card = front.current.getBoundingClientRect(), box = canvas.current.getBoundingClientRect();
          return {
            card: { x: card.left + card.width / 2 - box.left, y: card.top + card.height / 2 - box.top, width: card.width },
            // Fades out under the words beside it, and under the caption.
            fade: wide.matches ? [Math.min(0.24, 190 / box.width), 0, 0.1, 0.34] : [0, 0, 0.05, 0.36],
          };
        },
        onTurn: setActive,
        onTick: () => play("tick"),
        onLost() { stage.current = null; setView("picture"); },
      });
      if (left) return made.stop();
      stage.current = made;
      greeted = true;
      made.turnTo(lastActive);
      setView("table");
    }

    // Without 3D graphics the picture simply stays.
    const tryOpening = () => { open().catch(() => {}); };
    const start = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
    const waiting = start(tryOpening, { timeout: 1500 });
    const drawn = canvas.current;
    drawn.addEventListener("webglcontextrestored", tryOpening);
    return () => {
      left = true;
      window.cancelIdleCallback?.(waiting);
      drawn.removeEventListener("webglcontextrestored", tryOpening);
      stage.current?.stop();
      stage.current = null;
    };
  }, [cards, signature]);

  const turn = (steps) => setActive((active + steps + cards.length) % cards.length);

  // On the picture, a click beside the front card brings the card there forward. The live table does this itself.
  function pick(event) {
    if (stage.current || event.target !== surface.current) return;
    const { left, width } = front.current.getBoundingClientRect();
    turn(event.clientX < left + width / 2 ? -1 : 1);
  }

  return (
    <section className={styles.collection} data-view={view} aria-label="Project cards">
      <div ref={drawings} className={styles.pictures} aria-hidden="true">
        {pictures.map((index) => cards[index].slug).map((slug) => (
          <picture key={slug}>
            <source type="image/avif" media="(max-width: 430px)" srcSet={`/table/narrow/${slug}.avif`} />
            <source type="image/avif" srcSet={`/table/wide/${slug}.avif`} />
            <img src={`/table/wide/${slug}.webp`} alt="" fetchPriority="high" />
          </picture>
        ))}
      </div>
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <div className={styles.tray}>
        <div ref={surface} className={styles.surface} onClick={pick}>
          {edition === "christmas" && <Crystal stage={stage} view={view} />}
          <SeasonalArt edition={edition} active={active} />
          {/* Unseen, but it marks the front card's place, and it's what travels to the next page. */}
          <div ref={front} className={styles.front} data-card={current.slug} aria-hidden="true">
            <Engraving slug={current.slug} name={current.name} number={numeral(active + 1)} />
          </div>
          {/* Lets a click or tap open the front card. Keyboards and screen readers get the link below. */}
          <Link className={styles.open} href={`/projects/${current.slug}`} tabIndex={-1} aria-hidden="true" draggable={false} />
        </div>
        <div className={styles.caption}>
          <button type="button" aria-label="Previous project" onClick={() => turn(-1)}><Arrow direction="left" /></button>
          <p aria-live="polite"><Link href={`/projects/${current.slug}`}>{current.name}</Link> <span>{current.tagline}</span></p>
          <button type="button" aria-label="Next project" onClick={() => turn(1)}><Arrow direction="right" /></button>
        </div>
        {edition === "new-year" && <NewYear active={active} />}
      </div>
    </section>
  );
}
