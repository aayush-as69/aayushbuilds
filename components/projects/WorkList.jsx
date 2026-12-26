"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Engraving from "@/components/Engraving";
import WorkGrid from "@/components/WorkGrid";
import styles from "./WorkList.module.css";

const FILTERS = ["All", "Solo", "Team", "AI", "Hackathon", "Live demo"];

// Every project, as laptops or as a short list, and only one kind of them if someone likes. Both choices are kept in the
// address, so they can be shared and survive a visit to a project.
export default function WorkList({ projects }) {
  const [kind, setKind] = useState("All");
  const [short, setShort] = useState(false);
  const shown = kind === "All" ? projects : projects.filter(({ kinds }) => kinds.includes(kind));

  useEffect(() => {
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
    history.replaceState(history.state, "", query.size ? `?${query}` : location.pathname);
  }

  return (
    <>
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
    </>
  );
}
