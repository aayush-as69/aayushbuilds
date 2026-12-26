"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clockAt } from "@/data/editions";
import { play } from "@/lib/sound";
import { CloseButton, EnamelFilter, useEdition } from "./Editions";
import menu from "./Editions.module.css";
import styles from "./SeasonalArt.module.css";

const series = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));

// Remaps the green enamel in both the static picture and the moving table.
const enamel = { diwali: [1.6, -0.8, 0.6], holi: [-0.2, 0.65, 1.25] };

// The weather runs independently of the table, even when a new card comes forward.
export function Snowfall() {
  const { edition, snowing } = useEdition();
  const sky = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (edition !== "christmas") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(sky.current);
    return () => observer.disconnect();
  }, [edition]);
  if (edition !== "christmas") return null;
  return (
    <div ref={sky} className={styles.snowfall} data-snowfall={snowing && visible ? "falling" : "paused"} aria-hidden="true">
      <div className={styles.far} />
      <div className={styles.mid} />
      <div className={styles.near} />
    </div>
  );
}

// The same cut glass goes on the picture while the live table wakes up.
// Let WebGL carry it around the ring when the table can turn.
export function Crystal({ stage, view }) {
  const front = useRef(null);
  useEffect(() => {
    const table = stage.current;
    if (view !== "table" || !table) return;
    let left = false;
    const image = front.current;
    // The ruby finish also works when the crystal texture is slow or unavailable.
    if (image.complete && image.naturalWidth) table.setChristmas(true, image);
    else {
      table.setChristmas(true);
      image.decode().then(() => {
        if (!left) table.setChristmas(true, image);
      }).catch(() => {});
    }
    return () => { left = true; table.setChristmas(false); };
  }, [stage, view]);

  return (
    <div className={styles.facets} aria-hidden="true" data-crystal={view}>
      {[0, -1, 1, -2, 2].map((slot) => (
        <img key={slot} ref={slot === 0 ? front : null} alt="" src="/editions/crystal.svg"
          style={{ "--slot": slot }} />
      ))}
    </div>
  );
}

// All positions use the same reference frame as the table renders (6.5 by 2.8 card widths).
function Christmas() {
  return (
    <>
      <div className={styles.glint} />
      <img alt="" src="/editions/fir.webp" className={styles.fir} />
      <svg className={styles.scene} viewBox="0 0 1948 839">
        <defs>
          <radialGradient id="bulb">
            <stop stopColor="#fff" /><stop offset=".13" stopColor="#fffbcd" />
            <stop offset=".225" stopColor="#ffc158" stopOpacity=".82" />
            <stop offset=".4" stopColor="#ff981e" stopOpacity=".36" />
            <stop offset="1" stopColor="#ff8610" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className={styles.rim}>
          {series(19, (i) => {
            const x = (i - 9) * 64;
            const y = 548 - 0.000258 * x ** 2 - 0.000000000245 * x ** 4;
            return <circle key={i} cx={929 + x} cy={y} r="31" fill="url(#bulb)" style={{ animationDelay: `${i * 45}ms` }} />;
          })}
        </g>
      </svg>
    </>
  );
}

function Diwali() {
  return (
    <>
      <svg className={styles.scene} viewBox="0 0 1948 839">
        <g className={styles.rim} stroke="#ffc166" strokeWidth="1.8" fill="none">
          {series(12, (i) => {
            const x = (i - 5.5) * 90;
            return (
              <g key={i} transform={`translate(${929+x} ${524-x*x*0.000331}) rotate(${-x*0.04})`}>
                <path d="M-43 0Q0 -14 43 0Q0 14 -43 0Z" />
                <path d="M-30 0Q-12 2 0 -10Q12 2 30 0Q10 0 0 10Q-10 0 -30 0Z" fill="#bc4a14" />
                <circle r="4" fill="#ffe495" />
              </g>
            );
          })}
        </g>
      </svg>
      {[styles.left, styles.right].map((side) => (
        <div key={side} className={`${styles.lamp} ${side}`}><img alt="" src="/editions/diya.webp" /></div>
      ))}
    </>
  );
}

function YearInReview() {
  const dialog = useRef(null);
  return (
    <>
      <button type="button" className={styles.review} onClick={() => dialog.current.showModal()}>2026 in review</button>
      <dialog ref={dialog} className={menu.dialog} aria-labelledby="review-title" onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}>
        <div className={menu.box}>
          <CloseButton dialog={dialog} />
          <h2 id="review-title">2026 in review</h2>
          <div className={styles.highlights}>
            <p>I built <Link href="/projects/flowforge">FlowForge</Link> on my own. It placed 45th of 179 shortlisted teams at Homingo.</p>
            <p><Link href="/projects/briefready">BriefReady</Link> took me to the final round of CodeAstra India.</p>
            <p>For Winter Hacks, I worked on the backend and infrastructure of <Link href="/projects/annsetu">AnnSetu</Link> with three teammates.</p>
          </div>
        </div>
      </dialog>
    </>
  );
}

// The time in India under the cards, on the last day of the year how long there is to go, and after that a wish.
export function NewYear() {
  const [now, setNow] = useState(Date.now);
  const current = clockAt(now);
  useEffect(() => {
    let timer;
    function sync() {
      clearTimeout(timer);
      if (document.hidden) return;
      const time = Date.now(), cadence = clockAt(time).countdown ? 1000 : 60000;
      setNow(time);
      timer = setTimeout(sync, cadence - time % cadence + 10);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return (
    <div className={styles.time}>
      <span>{current.countdown ? `${current.countdown} to midnight IST` : current.fresh ? "Happy New Year" : `${current.time} IST`}</span>
      <YearInReview />
    </div>
  );
}

export default function SeasonalArt({ edition, active }) {
  if (edition !== "christmas" && !enamel[edition]) return null;
  return (
    <div className={styles.space} aria-hidden="true">
      {enamel[edition] && <EnamelFilter id="enamel" tint={enamel[edition]} />}
      <div className={styles.stage} key={active}>
        {edition === "christmas" && <Christmas />}
        {edition === "diwali" && <Diwali />}
        {edition === "holi" && <>
          <img alt="" src="/editions/gulal.webp" className={`${styles.powder} ${styles.left}`} />
          <img alt="" src="/editions/gulal.webp" className={`${styles.powder} ${styles.right}`} />
        </>}
      </div>
    </div>
  );
}
