import styles from "./tools.module.css";

// The answer comes first, directly under the question, and is read out when it changes.
export default function Panel({ label, answer, reason, tone, children }) {
  return (
    <div className={styles.panel} role="group" aria-label={label} data-tone={tone}>
      <div className={styles.answer} role="status">
        <p className={styles.verdict}>{answer}</p>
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
  return (
    <label className={styles.slider}>
      <span className={styles.sliderHead}><span>{label}</span><output>{text}</output></span>
      {children}
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text}
        onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}
