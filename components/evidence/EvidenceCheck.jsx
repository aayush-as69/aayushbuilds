"use client";

import { useState } from "react";
import Arrow from "@/components/Arrow";
import { rawUrl, sourceUrl } from "@/data/evidence";
import { findQuote } from "@/lib/evidence";
import styles from "./EvidenceCheck.module.css";

const messages = {
  checking: "Checking…",
  missing: "Not found",
  offline: "Couldn’t reach GitHub",
};

export default function EvidenceCheck({ items, names }) {
  const [results, setResults] = useState({});
  const [state, setState] = useState("idle");
  const total = items.length;
  const found = Object.values(results).filter((result) => result > 0).length;

  async function check() {
    setState("checking");
    setResults(Object.fromEntries(items.map((_, index) => [index, "checking"])));
    const files = new Map();
    const read = (url) => {
      if (!files.has(url)) files.set(url, fetch(url, { cache: "no-store" }).then((response) => {
        if (!response.ok) throw new Error(response.status);
        return response.text();
      }));
      return files.get(url);
    };
    await Promise.all(items.map(async (item, index) => {
      const result = await read(rawUrl(item)).then((text) => findQuote(item.quote, text)?.line ?? "missing", () => "offline");
      setResults((current) => ({ ...current, [index]: result }));
    }));
    setState("done");
  }

  return (
    <div>
      <div className={styles.bar}>
        <button type="button" className="button" onClick={check} disabled={state === "checking"}>
          {state === "idle" ? "Check every quote now" : state === "checking" ? "Reading the files on GitHub…" : "Check again"}
        </button>
        <p role="status">{state === "done" && (found === total
          ? `All ${total} quotes found, just now, in your browser.`
          : `${found} of ${total} quotes found. The links below open each source.`)}</p>
      </div>
      <ul className={styles.list}>
        {items.map((item, index) => {
          const result = results[index];
          return (
            <li key={`${item.slug}-${item.path}-${item.line}`}>
              <p className={styles.claim}>{item.claim}</p>
              <div className={styles.source}>
                <q>{item.quote.replace(/^\| | \|$/g, "").replace(/\*\*/g, "")}</q>
                <p>
                  <a href={sourceUrl(item)} aria-label={`${names[item.slug]}, ${item.path}, line ${item.line}, on GitHub`}>
                    {names[item.slug]}, {item.path}, <span className={styles.line}>line {item.line} <Arrow /></span>
                  </a>
                  <span className={styles.status} data-result={result > 0 ? "found" : result}>
                    {result > 0 ? `✓ Found on line ${result}` : messages[result]}
                  </span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
