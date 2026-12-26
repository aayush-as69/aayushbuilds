"use client";

import { useState } from "react";
import Link from "next/link";
import Engraving from "@/components/Engraving";
import { numeral } from "@/data/cards";
import { play } from "@/lib/sound";
import styles from "./DrawCard.module.css";

// The Star of the 404 page. A tap draws one of the projects from the deck, and never the same one twice in a row.
export default function DrawCard({ cards }) {
  const [drawn, setDrawn] = useState(null);
  const card = cards[drawn];

  function draw() {
    const rest = cards.map((_, index) => index).filter((index) => index !== drawn);
    setDrawn(rest[Math.floor(Math.random() * rest.length)]);
    play("page");
  }

  return (
    <div className={styles.deck}>
      <button type="button" className={styles.card} onClick={draw}>
        {/* CDIV is 404. */}
        <span key={drawn} data-drawn={card ? "" : undefined}><Engraving slug={card?.slug ?? "star"} name={card?.name ?? "The Star"} number={card ? numeral(drawn + 1) : "CDIV"} /></span>
        <span className="unseen">{card ? "Draw another card" : "Draw a card"}</span>
      </button>
      <p className="needs-script" aria-live="polite">
        {card ? <><Link className="text-link" href={`/projects/${card.slug}`}>{card.name}</Link> {card.tagline}</> : "Tap the card to draw one of my projects."}
      </p>
    </div>
  );
}
