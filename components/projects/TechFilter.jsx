"use client";

import { createContext, Fragment, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./TechFilter.module.css";

const Choice = createContext(null);

// The address decides what is shown, so a filtered list can be linked to and survives Back.
function FollowAddress({ technologies, onChange }) {
  const wanted = useSearchParams().get("with")?.toLowerCase();
  useLayoutEffect(() => {
    onChange(technologies.find(({ name }) => name.toLowerCase() === wanted) ?? null);
  }, [wanted, technologies, onChange]);
  return null;
}

function choose(name) {
  window.history.replaceState(null, "", name ? `?with=${encodeURIComponent(name)}` : window.location.pathname);
}

export default function TechFilter({ technologies, total, children }) {
  const [choice, setChoice] = useState(null);
  const bar = useRef(null);

  useEffect(() => {
    const pressed = bar.current.querySelector("[aria-pressed=true]");
    bar.current.scrollLeft = pressed.offsetLeft - (bar.current.clientWidth - pressed.offsetWidth) / 2;
  }, [choice]);

  return (
    <Choice.Provider value={choice?.name}>
      <Suspense fallback={null}><FollowAddress technologies={technologies} onChange={setChoice} /></Suspense>
      <div className={styles.filter}>
        <p id="filter-label">Show projects that use</p>
        <div ref={bar} className={styles.bar} role="group" aria-labelledby="filter-label">
          <button type="button" aria-pressed={!choice} onClick={() => choose()}>Anything</button>
          {technologies.filter(({ name, count }) => count > 1 || name === choice?.name).map(({ name, count }) => (
            <button key={name} type="button" aria-pressed={name === choice?.name} onClick={() => choose(name)}>{name} <span>{count}</span></button>
          ))}
        </div>
        <p role="status" className={styles.count}>
          {choice ? `${choice.count} of ${total} projects ${choice.count === 1 ? "uses" : "use"} ${choice.name}` : `All ${total} projects`}
        </p>
      </div>
      {children}
    </Choice.Provider>
  );
}

export function Row({ uses, className, children }) {
  const choice = useContext(Choice);
  return <li className={`archive-row ${className}`} hidden={Boolean(choice) && !uses.includes(choice)}>{children}</li>;
}

// A project's stack, with the chosen technology marked so it's clear why the project is listed.
export function Stack({ entries }) {
  const choice = useContext(Choice);
  return entries.map(({ label, name }, index) => (
    <Fragment key={label}>{index > 0 && ", "}{name === choice ? <mark className={styles.match}>{label}</mark> : label}</Fragment>
  ));
}
