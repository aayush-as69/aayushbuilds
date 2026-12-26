"use client";

import { EnamelFilter, tintTo, useEdition } from "@/components/Editions";
import { looks } from "@/data/looks";
import styles from "./Look.module.css";

const pieces = (count) => Array.from({ length: count }, (_, i) => <i key={i} />);

// What is behind the table in the looks from data/looks.js: the place it stands in, drawn by the look's stylesheet, and a
// canvas for whatever moves there.
export function LookScene() {
  const { edition } = useEdition();
  if (!looks[edition]) return null;
  return (
    <>
      <EnamelFilter id="enamel" tint={tintTo(looks[edition].tile)} />
      <div className={styles.scene} data-scene aria-hidden="true">{pieces(6)}</div>
      <canvas key={edition} className={styles.behind} data-behind aria-hidden="true" />
    </>
  );
}

// Things that stand right behind the table and keep their place beside it on every screen.
export function Near() {
  return <div className={styles.near}><div data-near aria-hidden="true">{pieces(6)}</div></div>;
}

// The look's own button, between the arrows under the cards.
export function ActButton({ look, onPress }) {
  return (
    <button type="button" className={styles.act} onClick={onPress}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={look.lines} />
      </svg>
      {look.act}
    </button>
  );
}
