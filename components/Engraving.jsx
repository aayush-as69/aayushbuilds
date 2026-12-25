import { engravings } from "@/data/cards";
import styles from "./Engraving.module.css";

// One card from the project collection. It fills whatever box it is placed in.
export default function Engraving({ slug, name, number }) {
  const tile = engravings.indexOf(engravings.includes(slug) ? slug : "star");
  return (
    <span className={styles.face} style={{ "--col": tile % 4, "--row": Math.floor(tile / 4) }}>
      {number && <span aria-hidden="true" className={styles.number}>{number}</span>}
      <span className={styles.art} aria-hidden="true" />
      <span className={styles.title}>{name}</span>
    </span>
  );
}
