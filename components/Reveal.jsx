"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Progressive reveal wrapper.
 * Renders at full opacity by default on SSR and initial paint so anchor jumps,
 * print views, and crawlers never hit invisible sections. On the client, once
 * mounted with motion enabled, off-screen blocks get a subtle 10px rise when
 * scrolled into view, falling back cleanly if IntersectionObserver is absent.
 */

export default function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [entered, setEntered] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setEntered(true);
      return undefined;
    }

    setEntered(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${Math.round(delay * 1000)}ms` } : undefined}
      className={`transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
        entered ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-95"
      } ${className}`}
    >
      {children}
    </div>
  );
}
