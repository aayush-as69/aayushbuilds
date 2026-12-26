"use client";

import { useEffect, useRef } from "react";
import { useEdition } from "@/components/Editions";
import { Enamel } from "@/components/SeasonalArt";
import { play } from "@/lib/sound";
import { useStill } from "@/lib/still";
import styles from "./Winter.module.css";

// The night behind the top of the homepage. The live table and its snow are drawn on the first of these, and only the
// snow on the second, where a browser can't draw the table.
export function WinterSky() {
  const { edition } = useEdition();
  const still = useStill();
  if (edition !== "winter") return null;
  return (
    <>
      <Enamel edition="winter" />
      <canvas key={`air-${still}`} className={styles.sky} data-air aria-hidden="true" />
      <canvas key={`flakes-${still}`} className={styles.sky} data-flakes aria-hidden="true" />
    </>
  );
}

// Shakes the snow globe, by button or by shaking the phone. `globe` is whatever draws the snow at the moment.
export default function ShakeGlobe({ globe }) {
  const { snowing } = useEdition();
  const still = useStill();
  const button = useRef(null);

  useEffect(() => {
    globe.current?.snowing(snowing);
    document.documentElement.toggleAttribute("data-calm", !snowing);
    return () => document.documentElement.removeAttribute("data-calm");
  }, [globe, snowing]);

  useEffect(() => {
    const band = button.current.closest(".band");
    const waiting = new Set();
    let gone = false, stopIce = null;

    // Snow has settled on the buttons, too. Touching one brushes it off.
    function brush({ target }) {
      const touched = target.closest?.(".button, button");
      if (!touched || "brushed" in touched.dataset) return;
      const box = touched.getBoundingClientRect(), sky = band.getBoundingClientRect();
      globe.current?.spill({ x: box.left - sky.left, y: box.top - sky.top, width: box.width });
      touched.dataset.brushed = "";
      const wait = setTimeout(() => { delete touched.dataset.brushed; waiting.delete(wait); }, 1500);
      waiting.add(wait);
    }
    band.addEventListener("pointerover", brush);
    band.addEventListener("click", brush);

    // Phones that tell without asking first can be shaken themselves.
    let jolts = 0, first = 0, last = -5000;
    function feel({ acceleration, timeStamp }) {
      if (!acceleration || Math.hypot(acceleration.x ?? 0, acceleration.y ?? 0, acceleration.z ?? 0) < 13) return;
      if (timeStamp - first > 900) { first = timeStamp; jolts = 0; }
      jolts += 1;
      const { top, bottom } = button.current.getBoundingClientRect();
      if (jolts < 4 || timeStamp - last < 1800 || bottom < 0 || top > innerHeight) return;
      last = timeStamp;
      jolts = 0;
      globe.current?.shake();
      play("globe");
    }
    const feels = !still && typeof DeviceMotionEvent !== "undefined" && !DeviceMotionEvent.requestPermission;
    if (feels) addEventListener("devicemotion", feel);

    if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      import("@/lib/ice").then(({ trail }) => { if (!gone) stopIce = trail(); }).catch(() => {});
    }
    return () => {
      gone = true;
      stopIce?.();
      waiting.forEach(clearTimeout);
      band.removeEventListener("pointerover", brush);
      band.removeEventListener("click", brush);
      if (feels) removeEventListener("devicemotion", feel);
    };
  }, [globe, still]);

  function shake() {
    globe.current?.shake();
    play("globe");
  }

  return (
    <button ref={button} type="button" className={styles.shake} onClick={shake}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6.3 17.2a8 8 0 1 1 11.4 0" />
        <path d="M5.2 17.2h13.6l1.4 4.3H3.8z" />
        <path d="M12 7v6.4M9.2 8.6l5.6 3.2M9.2 11.8l5.6-3.2" />
      </svg>
      Shake the globe
    </button>
  );
}
