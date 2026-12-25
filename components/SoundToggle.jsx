"use client";

import { useSyncExternalStore } from "react";
import { isOn, listen, play, setSound } from "@/lib/sound";

// At the top of every page, and beside each laptop that is playing.
export default function SoundToggle({ className = "round-button needs-script" }) {
  const on = useSyncExternalStore(listen, isOn, () => false);

  function toggle() {
    setSound(!on, true);
    // A small answer, so it is clear that it worked. The sound needs a moment to wake up.
    if (!on) setTimeout(() => play("bell"), 120);
  }

  return (
    <button type="button" className={className} onClick={toggle} aria-label={on ? "Turn sound off" : "Turn sound on"}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z" />
        <path d={on ? "M15.6 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" : "m16 9.6 4.8 4.8m0-4.8L16 14.4"} />
      </svg>
    </button>
  );
}
