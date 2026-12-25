"use client";

import { useId, useState } from "react";
import Panel from "./Panel";
import { readBrief } from "@/lib/rules/briefready";
import styles from "./tools.module.css";

const START = "Hi, we need a modern online store with Stripe payments. We’d like to launch quickly and have a flexible budget.";
const words = ["Nothing", "One thing", "Two things", "Three things", "Four things", "Five things", "Six things", "Seven things", "Eight things"];

const count = (number, thing) => `${number} ${thing}${number === 1 ? "" : "s"}`;

function highlight(text, items) {
  let at = 0;
  const parts = items.flatMap(({ start, end, label }) => {
    const plain = text.slice(at, start);
    at = end;
    return [plain, <mark key={start} data-label={label}>{text.slice(start, end)}</mark>];
  });
  // The trailing space keeps a final line break from collapsing.
  return [...parts, `${text.slice(at)} `];
}

export default function BriefReadyTool() {
  const [text, setText] = useState(START);
  const id = useId();
  const { items, missing } = readBrief(text);
  const settled = items.filter(({ label }) => label === "confirmed");
  const vague = items.filter(({ label }) => label === "unclear");
  const gaps = [
    vague.length && count(vague.length, "vague phrase"),
    missing.length && count(missing.length, "missing decision"),
  ].filter(Boolean).join(" and ");
  const questions = [
    ...vague.map(({ start, quote, question }) => ({ key: start, about: `“${quote}”`, question })),
    ...missing.map(({ category, name, question }) => ({ key: category, about: `${name}, never mentioned`, question })),
  ];

  return (
    <Panel label="Try BriefReady’s first read of a message" tone={questions.length ? "warn" : settled.length ? "good" : "stop"}
      answer={`${words[settled.length] || `${settled.length} things`} for certain${settled.length ? "" : " yet"}.`}
      reason={questions.length
        ? `${gaps}, each turned into a question below.`
        : text.trim() ? "Nothing vague and nothing missing, as far as these rules can tell." : "Type a client’s message to see what it really pins down."}>
      <div className={styles.field}>
        <label htmlFor={id}>A client’s message</label>
        <div className={styles.editor}>
          <div aria-hidden="true">{highlight(text, items)}</div>
          <textarea id={id} maxLength={600} spellCheck={false} value={text} onChange={(event) => setText(event.target.value)} />
        </div>
        <p className={styles.legend}><span><mark data-label="confirmed">Settled</mark></span><span><mark data-label="unclear">Vague</mark></span></p>
      </div>
      {questions.length > 0 && (
        <div>
          <h4 className={styles.listTitle}>Questions to send back</h4>
          <ol className={styles.questions}>
            {questions.map(({ key, about, question }) => <li key={key}><span>{about}</span>{question}</li>)}
          </ol>
        </div>
      )}
      <p className={styles.note}>BriefReady itself looks for more missing decisions. This version checks budget, deadline and how the work gets accepted.</p>
    </Panel>
  );
}
