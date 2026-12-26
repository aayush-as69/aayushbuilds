"use client";

import { useEffect } from "react";

// Free hosting puts a demo to sleep when nobody uses it, and waking it takes up to a minute. This starts as soon as
// someone opens the project's page, so that the demo is often awake by the time they get to its button.
const woken = new Set();

export default function WakeDemo({ url }) {
  useEffect(() => {
    if (woken.has(url) || navigator.connection?.saveData) return undefined;
    const wait = setTimeout(() => {
      woken.add(url);
      fetch(url, { mode: "no-cors", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {});
    }, 1200);
    return () => clearTimeout(wait);
  }, [url]);
  return null;
}
