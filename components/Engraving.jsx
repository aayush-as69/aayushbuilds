import styles from "./Engraving.module.css";

// One card from the project collection. It fills whatever box it is placed in.
export default function Engraving({ slug, name, number }) {
  return (
    <span className={styles.face}>
      {number && <span aria-hidden="true" className={styles.number}>{number}</span>}
      {/* The files are already small, and next/image would only add script to the page. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.art} src={`/cards/${slug}.webp`} alt="" width="350" height="350" loading="lazy" fetchPriority="low" />
      <span className={styles.title}>{name}</span>
    </span>
  );
}
