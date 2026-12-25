"use client";

import { useEffect, useState } from "react";
import styles from "./Contents.module.css";

// A section counts as current once its top is this close to the top of the window.
// The shortest section is taller than this, so a clicked link always marks itself.
const NEAR_TOP = 160;

export default function Contents({ sections }) {
  const [current, setCurrent] = useState(sections[0].id);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    function mark() {
      const { innerHeight, scrollY } = window;
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const read = atEnd ? targets : targets.filter((target) => target.getBoundingClientRect().top < NEAR_TOP);
      setCurrent((read.at(-1) ?? targets[0]).id);
    }
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    return () => window.removeEventListener("scroll", mark);
  }, [sections]);

  return (
    <nav className={styles.contents} aria-label="On this page">
      <ul>
        {sections.map(({ id, title }) => (
          <li key={id}><a href={`#${id}`} aria-current={id === current ? "location" : undefined}>{title}</a></li>
        ))}
      </ul>
    </nav>
  );
}
