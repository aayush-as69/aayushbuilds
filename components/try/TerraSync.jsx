"use client";

import { useState } from "react";
import { cheer, Choices, Frame } from "./kit";
import s from "./Try.module.css";

const TEAMS = ["Water", "Roads", "Electricity", "Ask a person"];
const REPORTS = [
  { parts: ["Water has been ", "running down our street", " since last night. I think a ", "pipe burst", "."], right: "Water", why: "Those words point to one team, and TerraSync is sure enough to send it there straight away." },
  { parts: ["My neighbour borrowed ", "my ladder", " in October and won’t give it back."], right: "Ask a person", why: "That’s a quarrel, not something the city can fix. TerraSync doesn’t guess here. It leaves the decision to a person." },
];

export default function TerraSync() {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const { parts, right, why } = REPORTS[step], last = step === REPORTS.length - 1;
  return (
    <Frame
      ask="Someone in the city sends this report. Which team should get it?"
      onReset={last && answer ? () => { setStep(0); setAnswer(null); } : undefined}
      tone={answer ? (answer === right ? "good" : "bad") : undefined}
      say={answer ? `${answer === right ? "TerraSync agrees." : `TerraSync would choose “${right}”.`} ${why}` : `Report ${step + 1} of ${REPORTS.length}`}
    >
      <p className={s.note}>{parts.map((part, i) => (answer && i % 2 ? <mark key={part}>{part}</mark> : part))}</p>
      <Choices options={TEAMS} chosen={answer} right={answer ? right : undefined} disabled={Boolean(answer)} onChoose={(team) => { if (answer) return; setAnswer(team); cheer(team === right); }} />
      {answer && !last && <div className={s.row}><button type="button" className={s.main} onClick={() => { setStep(step + 1); setAnswer(null); }}>Next report</button></div>}
    </Frame>
  );
}
