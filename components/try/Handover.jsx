"use client";

import { useState } from "react";
import { cheer, Choices, Frame } from "./kit";
import s from "./Try.module.css";

const NOTE = ["After every update, restart the payment service by hand.", " ", "Asha knows the password."];
const YES = "It’s in the note", NO = "It isn’t";
const CLAIMS = [
  { text: "The payment service has to be restarted by hand after every update.", right: YES, line: 0, why: "The note says exactly that. Handover links the sentence to these words, so anyone can check it in seconds." },
  { text: "Asha restarts the payment service.", right: NO, line: 2, why: "The note only says that she knows the password. Handover would warn that the rest is a guess." },
  { text: "The password changes every month.", right: NO, line: null, why: "Nothing in the note says so, however likely it sounds. Handover shows it as a gap, never as a fact." },
];

export default function Handover() {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const claim = CLAIMS[step], last = step === CLAIMS.length - 1;

  return (
    <Frame
      ask={`An AI read this note and wrote: “${claim.text}” Is that true?`}
      onReset={last && answer ? () => { setStep(0); setAnswer(null); } : undefined}
      tone={answer ? (answer === claim.right ? "good" : "bad") : undefined}
      say={answer ? `${answer === claim.right ? "Right." : "Not quite."} ${claim.why}` : `Sentence ${step + 1} of ${CLAIMS.length}`}
    >
      <p className={s.note}><b>Ravi, 12 November</b>{NOTE.map((line, i) => (answer && claim.line === i ? <mark key={line}>{line}</mark> : line))}</p>
      <Choices options={[YES, NO]} chosen={answer} right={answer ? claim.right : undefined} disabled={Boolean(answer)} onChoose={(option) => { if (answer) return; setAnswer(option); cheer(option === claim.right); }} />
      {answer && !last && <div className={s.row}><button type="button" className={s.main} onClick={() => { setStep(step + 1); setAnswer(null); }}>Next sentence</button></div>}
    </Frame>
  );
}
