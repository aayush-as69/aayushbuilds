"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { descriptions, engravings } from "@/data/cards";
import styles from "./ProductEditions.module.css";

export default function ProductEditions({ products }) {
  const [active, setActive] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const start = useRef(null);
  const swiped = useRef(false);
  const current = products[active];
  const count = products.length;

  function choose(index) {
    setDrawn(true);
    setActive((index + count) % count);
  }

  function endSwipe(event) {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swiped.current = true;
      choose(active + (dx < 0 ? 1 : -1));
    }
  }

  return (
    <section id="projects" className={styles.deck} aria-label="Project card collection">
      <header className={styles.heading}><h2>Project collection</h2><Link href="/projects">View all projects</Link></header>
      <div className={styles.stage} role="group" aria-label="Project cards"
        onPointerDown={event => {
          swiped.current = false;
          if (event.pointerType !== "mouse") start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={endSwipe} onPointerCancel={() => { start.current = null; }}
        onClickCapture={event => { if (swiped.current && event.detail) event.stopPropagation(); }}>
        {products.map(({ name, slug }, index) => {
          let slot = (index - active + count) % count;
          if (slot > count / 2) slot -= count;
          if (Math.abs(slot) > 2) return null;
          const tile = engravings.indexOf(engravings.includes(slug) ? slug : "star");
          return <button key={slug} type="button" className={styles.card}
            data-active={slot === 0} data-drawn={drawn && slot === 0}
            aria-pressed={slot === 0} onClick={() => choose(index)}
            style={{ "--slot": slot, "--distance": Math.abs(slot), "--col": tile % 4, "--row": Math.floor(tile / 4) }}>
            <span className={styles.face}>
              <span aria-hidden="true" className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.art} aria-hidden="true" />
              <span className={styles.title}>{name}</span>
            </span>
          </button>;
        })}
      </div>
      <div className={styles.info}>
        <button type="button" aria-label="Previous project" onClick={() => choose(active - 1)}>←</button>
        <div aria-live="polite" aria-atomic="true">
          <p>{descriptions[current.slug] || current.summary}</p>
          <Link href={`/projects/${current.slug}`} aria-label={`Read case study for ${current.name}`}>Read case study</Link>
        </div>
        <button type="button" aria-label="Next project" onClick={() => choose(active + 1)}>→</button>
      </div>
    </section>
  );
}
