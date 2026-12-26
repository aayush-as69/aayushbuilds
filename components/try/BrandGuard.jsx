"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

const PARTS = [
  { key: "headline", wrong: "The best coffee in India", fixed: "Coffee, roasted every Tuesday", rule: "The rules don’t allow “best” without proof." },
  { key: "offer", wrong: "50% off this week", fixed: "30% off this week", rule: "The brand never gives more than 30% off." },
  { key: "call", wrong: "Order now", fixed: "Order now", rule: "The brand’s buttons are always green." },
];

export default function BrandGuard() {
  const [fixed, setFixed] = useState([]);
  const [before, setBefore] = useState(false);
  const done = fixed.length === PARTS.length, latest = PARTS.find(({ key }) => key === fixed.at(-1));

  return (
    <Frame
      ask="This advert breaks three of the brand’s rules: a claim, an offer and a colour. Tap what looks wrong."
      onReset={fixed.length ? () => { setFixed([]); setBefore(false); } : undefined}
      tone={latest ? "good" : undefined}
      say={done ? "All three are fixed. BrandGuard shows the rule behind each one, and a person still decides whether the advert goes out." : latest ? `${latest.rule} Fixed. ${PARTS.length - fixed.length} to go.` : "Nothing found yet."}
    >
      <div className={s.advert}>
        {PARTS.map(({ key, wrong, fixed: right }) => {
          const good = fixed.includes(key) && !before;
          return <button key={key} type="button" className={s[key]} data-done={good || undefined} aria-label={good ? `${right}, fixed` : wrong} onClick={() => { if (fixed.includes(key)) return; setFixed([...fixed, key]); cheer(true); }}>{good ? right : wrong}</button>;
        })}
      </div>
      {done && <div className={s.row}><button type="button" className={s.pick} aria-pressed={before} onClick={() => setBefore(!before)}>{before ? "Show it after" : "Show it before"}</button></div>}
    </Frame>
  );
}
