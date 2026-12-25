import { useId, useState } from "react";
import styles from "./tools.module.css";

// The answer comes first, directly under the question, and is read out when it changes.
export default function Panel({ label, answer, reason, tone, children }) {
  const [last, setLast] = useState({ answer, changed: false });
  if (last.answer !== answer) setLast({ answer, changed: true });

  return (
    <div className={styles.panel} role="group" aria-label={label} data-tone={tone}>
      <div className={styles.answer} role="status">
        <p key={answer} className={styles.verdict} data-changed={last.changed}>{answer}</p>
        <p className={styles.reason}>{reason}</p>
      </div>
      {children}
    </div>
  );
}

export function Mark({ ok }) {
  return (
    <svg className={styles.mark} data-ok={ok} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {ok ? <path d="M3 8.5 6.5 12 13 4.5" /> : <path d="M8 3v6.2M8 12.2v.6" strokeLinecap="round" />}
    </svg>
  );
}

export function Slider({ label, value, min, max, step = 1, text, onChange, children }) {
  const id = useId();
  return (
    <div className={styles.slider}>
      <div className={styles.sliderHead}><label htmlFor={id}>{label}</label><span aria-hidden="true">{text}</span></div>
      {children}
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text}
        onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}
