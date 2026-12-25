"use client";

import { useId, useState } from "react";
import Panel from "./Panel";
import { findQuote } from "@/lib/evidence";
import { checkClaim } from "@/lib/rules/handover";
import styles from "./tools.module.css";

const SOURCE = "Decision: seat holds expire after 10 minutes. Do not raise it, the payment page times out at 12.";
const START = { claim: "Seat holds expire after 10 minutes.", quote: "seat holds expire after 10 minutes" };
const experiments = [
  ["Change the number", { ...START, claim: "Seat holds expire after 15 minutes." }],
  ["Flip the meaning", { ...START, claim: "Seat holds never expire after 10 minutes." }],
  ["Invent a quote", { claim: "Seat holds expire after 30 minutes.", quote: "seat holds expire after 30 minutes" }],
];

const answers = {
  verified: ["Straight from the meeting notes.", "Quote-verified. The quote is in the notes, and the claim says what the quote says."],
  inferred: ["The notes, but they don’t quite say that.", "Inferred. The quote is real, but the claim goes beyond it, so a person has to judge."],
  unsupported: ["Nobody can show you.", "Unsupported. Those words aren’t in the notes, so Handover won’t stand behind the claim."],
};

export default function HandoverTool() {
  const [entry, setEntry] = useState(START);
  const claimId = useId();
  const quoteId = useId();
  const { label, note } = checkClaim({ ...entry, source: SOURCE });
  const found = label !== "unsupported" && findQuote(entry.quote, SOURCE);
  const [answer, reason] = answers[label];
  const change = (field) => (event) => setEntry({ ...entry, [field]: event.target.value });

  return (
    <Panel label="Try Handover’s quote check" tone={{ verified: "good", inferred: "warn", unsupported: "stop" }[label]} answer={answer} reason={reason}>
      <div className={styles.split}>
        <figure className={styles.paper}>
          <figcaption>Meeting notes, 12 November</figcaption>
          <blockquote>
            {found ? <>{SOURCE.slice(0, found.start)}<mark>{SOURCE.slice(found.start, found.end)}</mark>{SOURCE.slice(found.end)}</> : SOURCE}
          </blockquote>
        </figure>
        <div className={styles.controls}>
          <div className={styles.field}>
            <label htmlFor={claimId}>The claim</label>
            <textarea id={claimId} rows={2} maxLength={200} value={entry.claim} onChange={change("claim")} />
          </div>
          <div className={styles.field}>
            <label htmlFor={quoteId}>The quote behind it</label>
            <textarea id={quoteId} rows={2} maxLength={200} value={entry.quote} onChange={change("quote")} />
          </div>
        </div>
      </div>
      <div className={styles.buttons} role="group" aria-label="Try to fool it">
        {experiments.map(([name, next]) => <button key={name} type="button" onClick={() => setEntry(next)}>{name}</button>)}
        <button type="button" onClick={() => setEntry(START)}>Start over</button>
      </div>
      <p className={styles.note}>{note}</p>
    </Panel>
  );
}
