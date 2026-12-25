"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clockAt } from "@/data/editions";
import { play } from "@/lib/sound";
import { CloseButton, useEdition } from "./Editions";
import menu from "./Editions.module.css";
import styles from "./SeasonalArt.module.css";

const series = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));

// Remap the green enamel in both the static picture and the moving table.
// The alpha row is zero for brass (R >= G), so the lettering and metal are unchanged.
const enamel = { "new-year": [0.1, -0.3, 1.1], winter: [0.03, -0.32, 0.98], diwali: [1.6, -0.8, 0.6], holi: [-0.2, 0.65, 1.25] };
export function Enamel({ edition }) {
  const [r, g, b] = enamel[edition];
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id="enamel" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix values={`${1-r} ${r} 0 0 0  ${-g} ${1+g} 0 0 0  ${-b} ${b} 1 0 0  -13 13 0 0 0`} />
        <feComposite in2="SourceGraphic" operator="atop" />
      </filter>
    </svg>
  );
}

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
    image.decode().then(() => {
      if (!left) table.setCrystal(image);
    }).catch(() => {}); // An unavailable coating leaves the original engraved faces.
    return () => { left = true; table.setCrystal(null); };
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
      <img alt="" src="/editions/bow.webp" className={styles.bow} />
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

function Fireworks() {
  return (
    <svg className={styles.scene} viewBox="0 0 1948 839">
      {[-1, 1].map((side) => (
        <g key={side} className={styles.flare}>
          <g transform={`translate(${929 + side * 473} 280) scale(${side} 1)`}>
            {series(9, (i) => (
              <g key={i} transform={`rotate(${i * 7 - 24})`}>
                <path d="M0 0 Q12 -99 78 -138" pathLength="1" stroke="#f2c37b" strokeWidth="1.7" fill="none" />
                <circle cx="78" cy="-138" r={i % 2 ? 3 : 5} fill="#fff2b9" />
              </g>
            ))}
          </g>
        </g>
      ))}
    </svg>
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

// Drive both faces with one timer, aligned to the next second on Dec 31 and to the next minute otherwise.
export function NewYear({ active }) {
  const [now, setNow] = useState(Date.now);
  const current = clockAt(now);
  useEffect(() => {
    let timer, year = clockAt(Date.now()).year;
    function sync() {
      clearTimeout(timer);
      if (document.hidden) return;
      const time = Date.now(), clock = clockAt(time);
      if (clock.year > year) play("bell");
      year = clock.year;
      setNow(time);
      const cadence = clock.countdown ? 1000 : 60000;
      timer = setTimeout(sync, cadence - time % cadence + 10);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return (
    <>
      <div className={styles.sky}>
        <div className={styles.dial} aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <path transform={`rotate(${current.hour} 100 100)`} d="M100 105L94 92L100 51L106 92Z" fill="#ffdc8d" />
            <path transform={`rotate(${current.minute} 100 100)`} d="M100 110L96 92L100 30L104 92Z" fill="#fff0b4" />
            <circle cx="100" cy="100" r="7" fill="#ac752f" stroke="#ffe2a3" strokeWidth="3" />
          </svg>
        </div>
        <div className={styles.stage} aria-hidden="true"><Fireworks key={`${active}-${current.year}`} /></div>
      </div>
      <div className={styles.time}>
        {current.countdown ? <span>{current.countdown} to midnight IST</span> : <span>{current.time} IST</span>}
        <YearInReview />
      </div>
    </>
  );
}

export default function SeasonalArt({ edition, active }) {
  if (edition === "classic" || edition === "winter") return null;
  return (
    <div className={styles.space} aria-hidden="true">
      {enamel[edition] && <Enamel edition={edition} />}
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
