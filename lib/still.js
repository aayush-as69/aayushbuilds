import { useSyncExternalStore } from "react";

// Some people ask their device for less motion. They can also change their mind while the page is open.
const QUERY = "(prefers-reduced-motion: reduce)";

export const still = () => matchMedia(QUERY).matches;

// Calls `tell` whenever that changes, and returns what puts an end to it.
export function watchStill(tell) {
  const asked = matchMedia(QUERY);
  asked.addEventListener("change", tell);
  return () => asked.removeEventListener("change", tell);
}

export const useStill = () => useSyncExternalStore(watchStill, still, () => false);
