"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Engraving from "@/components/Engraving";
import WorkGrid from "@/components/WorkGrid";
import Gallery from "./Gallery";
import styles from "./WorkList.module.css";

const FILTERS = ["All", "Solo", "Team", "AI", "Hackathon", "Live demo"];

// Says when the address changes. The menu's "Work", for example, leads back to all of them.
function Address({ onChange }) {
  const query = useSearchParams();
  useEffect(onChange, [query, onChange]);
  return null;
}

// Every project, as laptops or as a short list, and only one kind of them if someone likes. Both choices are kept in the
// address, so they can be shared and survive a visit to a project. `children` is the heading, beside the landing pages.
export default function WorkList({ projects, children }) {
  const [kind, setKind] = useState("All");
  const [short, setShort] = useState(false);
  const shown = kind === "All" ? projects : projects.filter(({ kinds }) => kinds.includes(kind));

  const read = useCallback(() => {
    const asked = new URLSearchParams(location.search);
    setKind(FILTERS.find((name) => name.toLowerCase().replace(" ", "-") === asked.get("show")) ?? "All");
    setShort(asked.get("as") === "list");
  }, []);

  function choose(nextKind, nextShort) {
    setKind(nextKind);
    setShort(nextShort);
    const query = new URLSearchParams();
    if (nextKind !== "All") query.set("show", nextKind.toLowerCase().replace(" ", "-"));
    if (nextShort) query.set("as", "list");
    // Without a state of its own the router takes notice, and knows what the menu's "Work" has to change.
    history.replaceState(null, "", query.size ? `?${query}` : location.pathname);
  }

  return (
    <>
      <Suspense><Address onChange={read} /></Suspense>
      <header className={`page-intro ${styles.intro}`}>
        <div>{children}</div>
        <Gallery projects={projects} shown={shown} />
      </header>
      <div className={styles.work}>
        <div className={`${styles.bar} needs-script`}>
          <div role="group" aria-label="Show">
            {FILTERS.map((name) => {
              const count = name === "All" ? projects.length : projects.filter(({ kinds }) => kinds.includes(name)).length;
              return <button key={name} type="button" aria-pressed={kind === name} onClick={() => choose(name, short)}>{name} <span>{count}</span></button>;
            })}
          </div>
          <div role="group" aria-label="View">
            <button type="button" aria-pressed={!short} onClick={() => choose(kind, false)}>Laptops</button>
            <button type="button" aria-pressed={short} onClick={() => choose(kind, true)}>List</button>
          </div>
        </div>
        <p className="unseen" role="status">{kind === "All" ? "" : `${shown.length} projects`}</p>
        {short ? (
          <ul className={styles.list}>
            {shown.map(({ slug, name, tagline, kinds }) => (
              <li key={slug}>
                <span className={styles.card} aria-hidden="true"><Engraving slug={slug} name="" /></span>
                <div>
                  <h2><Link href={`/projects/${slug}`}>{name}</Link></h2>
                  <p>{tagline}</p>
                </div>
                <p className={styles.kinds}>{kinds.join(" · ")}</p>
              </li>
            ))}
          </ul>
        ) : <WorkGrid projects={shown} as="h2" />}
      </div>
    </>
  );
}
