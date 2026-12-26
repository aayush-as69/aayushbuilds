"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

const ENTRIES = [
  { name: "Kisan Helper", claim: "“AI-powered advice for farmers”", files: ["a map", "a price list"] },
  { name: "Fasal Guide", claim: "“AI-powered advice for farmers”", files: ["a map", "a language model"], proof: "a language model" },
];

export default function BharatCodeAtlas() {
  const [pick, setPick] = useState(null);
  const right = ENTRIES.find(({ proof }) => proof);
  return (
    <Frame
      ask="Two made-up projects describe themselves in the same words. Which one really uses AI?"
      onReset={pick ? () => setPick(null) : undefined}
      tone={pick ? (pick === right.name ? "good" : "bad") : undefined}
      say={!pick ? "You can’t tell from the descriptions. Guess, and look inside." : `${pick === right.name ? "Yes" : "It’s the other one"}. Only ${right.name} has a language model among its files. The app shows where it found that, next to the claim.`}
    >
      <div className={s.cards}>
        {ENTRIES.map(({ name, claim, files, proof }) => (
          <div key={name}>
            <h3>{name}</h3>
            <p>{claim}</p>
            {pick ? <ul>{files.map((file) => <li key={file} data-mark={file === proof ? "good" : undefined}>{file === proof ? "✓ " : ""}Its files use {file}</li>)}</ul>
              : <div className={s.row} style={{ marginTop: 14 }}><button type="button" className={s.pick} onClick={() => { setPick(name); cheer(name === right.name); }}>This one</button></div>}
          </div>
        ))}
      </div>
    </Frame>
  );
}
