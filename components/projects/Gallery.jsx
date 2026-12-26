import Link from "next/link";
import Arrow from "@/components/Arrow";
import Drift from "./Drift";
import styles from "./Gallery.module.css";

// Each column holds its cards twice, so it can loop without a gap. The second set is for the eye only.
function Column({ projects }) {
  return (
    <ul className={styles.track}>
      {[false, true].flatMap((copy) => projects.map(({ slug, name }, index) => (
        <li key={`${slug}-${copy}`} className={copy ? styles.copy : undefined} aria-hidden={copy || undefined}>
          <Link className={styles.card} href={`/projects/${slug}`} tabIndex={copy ? -1 : undefined} aria-label={name}>
            <img src={`/projects/small/${slug}.webp`} alt="" width={640} height={400} loading={index < 2 ? "eager" : "lazy"} decoding="async" />
            <span className={styles.name}>{name} <Arrow direction="right" /></span>
          </Link>
        </li>
      )))}
    </ul>
  );
}

export default function Gallery({ projects }) {
  return (
    <Drift>
      <Column projects={projects.filter((_, index) => index % 2 === 0)} />
      <Column projects={projects.filter((_, index) => index % 2 === 1)} />
    </Drift>
  );
}
