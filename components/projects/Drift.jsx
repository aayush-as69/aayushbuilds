"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Gallery.module.css";

// The columns only move by transform. Undo any scrolling of the box itself, by find-in-page for example.
function resetScroll({ currentTarget }) {
  currentTarget.scrollTop = 0;
}

// Hovering and focusing pause the columns in CSS. This adds the button, stops the
// movement off screen, and brings a card into view when someone tabs to it.
export default function Drift({ children }) {
  const frame = useRef(null);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  function reveal({ target }) {
    if (!target.matches(":focus-visible")) return;
    const card = target.closest("li");
    const track = card.parentElement;
    const [drift] = track.getAnimations();
    if (!drift) return;
    const { duration, direction } = drift.effect.getTiming();
    const moved = Math.max(0, card.offsetTop - 40) / (track.offsetHeight / 2);
    // Running backwards, a full loop would already be the start of the next one.
    drift.currentTime = duration * (direction === "reverse" ? Math.min(0.9999, 1 - moved) : moved);
  }

  return (
    <section className={styles.panel} aria-label="Landing pages">
      <div ref={frame} className={styles.window} data-still={paused || !onScreen} onFocus={reveal} onScroll={resetScroll}>{children}</div>
      <div className={styles.foot}>
        <p>Pick a landing page to read its case study.</p>
        <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M5 2.5v11l8.5-5.5z" : "M4 3h2.6v10H4zM9.4 3H12v10H9.4z"} />
          </svg>
        </button>
      </div>
    </section>
  );
}
