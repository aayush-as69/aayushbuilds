import styles from "./Calendar.module.css";

const kinds = ["Civil", "Mechanical", "Electrical", "Chemical", "Marine", "Computer"];

// A small drawing of the calendar mentioned in the About text. The list is illustrative.
export default function Calendar() {
  return (
    <div className={styles.calendar} aria-hidden="true">
      <p>Engineers</p>
      <ul>{kinds.map((kind) => <li key={kind}>{kind}</li>)}</ul>
      <svg viewBox="0 0 150 46" fill="none"><path pathLength="1" d="M20 27C14 12 62 4 98 7c34 3 45 14 34 24-13 11-60 13-90 8C22 35 12 24 30 14 48 5 88 3 116 10" /></svg>
    </div>
  );
}
