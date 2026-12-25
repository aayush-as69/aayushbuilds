"use client";

import { useState } from "react";
import Arrow from "@/components/Arrow";
import { findQuote } from "@/lib/evidence";
import styles from "./QuoteCheck.module.css";

const problems = {
  missing: "These words aren’t in the file.",
  offline: "GitHub didn’t answer. The link above opens the same line.",
};

// The lines that hold the quote, with two either side so it can be read in context.
// A table row stands alone, because the rows around it are about something else.
function inContext(quote, text) {
  const hit = findQuote(quote, text);
  if (!hit) return null;
  const file = text.split("\n");
  const first = hit.line - 1;
  const around = file[first].startsWith("|") ? 0 : 2;
  let start = 0;
  const lines = file.map((line, index) => {
    const from = Math.max(0, hit.start - start);
    const to = Math.max(from, hit.end - start);
    start += line.length + 1;
    return { number: index + 1, before: line.slice(0, from), quoted: line.slice(from, to), after: line.slice(to) };
  });
  const last = lines.findLastIndex(({ quoted }) => quoted);
  return lines.slice(Math.max(0, first - around), last + around + 1);
}

async function read(url) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(response.status);
  return response.text();
}

export default function QuoteCheck({ items }) {
  const [state, setState] = useState("idle");
  const [results, setResults] = useState({});
  const total = items.length;
  const found = Object.values(results).filter(Array.isArray).length;
  const every = total === 2 ? "both" : `all ${total}`;
  const severalProjects = new Set(items.map(({ slug }) => slug)).size > 1;

  async function checkAll() {
    if (state === "checking") return;
    setState("checking");
    setResults({});
    const files = new Map();
    await Promise.all(items.map(async ({ quote, raw }, index) => {
      if (!files.has(raw)) files.set(raw, read(raw));
      const result = await files.get(raw).then((text) => inContext(quote, text) ?? "missing", () => "offline");
      setResults((current) => ({ ...current, [index]: result }));
    }));
    setState("done");
  }

  return (
    <>
      <div className={styles.bar}>
        <button type="button" className="button" onClick={checkAll} aria-disabled={state === "checking"}>
          {state === "idle" && `Find ${total === 1 ? "this quote" : `${every} quotes`} on GitHub`}
          {state === "checking" && "Reading from GitHub…"}
          {state === "done" && "Check again"}
        </button>
        <p role="status" data-found={found === total}>
          {state === "done" && (found === total
            ? `Found${total === 1 ? "" : ` ${every}`}, just now, in your browser.`
            : `${found} of ${total} found.`)}
        </p>
      </div>
      <ul className={styles.list}>
        {items.map(({ claim, quote, project, path, line, source }, index) => {
          const result = results[index];
          const lines = Array.isArray(result) ? result : [{ number: line, before: quote }];
          const place = `${severalProjects ? `${project}, ` : ""}${path}, line ${line}`;
          return (
            <li key={claim}>
              <p className={styles.claim}>{claim}</p>
              <figure className={styles.paper}>
                <figcaption>
                  <a href={source} aria-label={`${place}, on GitHub`}>{place} <Arrow /></a>
                  {Array.isArray(result) && <span>✓ Found</span>}
                </figcaption>
                <div className={styles.lines}>
                  {lines.map(({ number, before, quoted, after }) => (
                    <p key={number} data-quoted={Boolean(quoted) || lines.length === 1}>
                      <span aria-hidden="true">{number}</span>
                      <code>{before}{quoted && <mark>{quoted}</mark>}{after}</code>
                    </p>
                  ))}
                </div>
                {problems[result] && <p className={styles.problem}>{problems[result]}</p>}
              </figure>
            </li>
          );
        })}
      </ul>
    </>
  );
}
