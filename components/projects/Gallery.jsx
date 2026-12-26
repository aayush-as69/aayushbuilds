import Link from "next/link";
import Arrow from "@/components/Arrow";
import { useStill } from "@/lib/still";
import Drift from "./Drift";
import styles from "./Gallery.module.css";

// Each column holds its cards twice, so it can loop without a gap. The second set is for the eye only, and so is a whole
// column that repeats the one beside it.
function Column({ projects, shown, repeats = false }) {
  return (
    <ul className={styles.track} style={{ "--cards": projects.length }} aria-hidden={repeats || undefined}>
      {[false, true].flatMap((second) => projects.map(({ slug, name }, index) => {
        const copy = second || repeats;
        return (
          <li key={`${slug}-${second}`} className={copy ? styles.copy : undefined} aria-hidden={copy || undefined} inert={!shown.some((project) => project.slug === slug)}>
            <Link className={styles.card} href={`/projects/${slug}`} tabIndex={copy ? -1 : undefined} aria-label={name}>
              <img src={`/projects/small/${slug}.webp`} alt="" width={640} height={400} loading={index < 2 ? "eager" : "lazy"} decoding="async" />
              <span className={styles.name}>{name} <Arrow direction="right" /></span>
            </Link>
          </li>
        );
      }))}
    </ul>
  );
}

// The landing pages of the projects that are `shown`. Where nothing moves they all stay in their places and the others
// fade, because anything else would push the page about.
export default function Gallery({ projects, shown }) {
  const still = useStill(), all = still ? projects : shown;
  // A column needs three cards to fill the window. With too few for two columns, both have the same ones, half a round apart.
  const few = all.length < 6, half = Math.ceil(all.length / 2);
  const columns = few ? [all, [...all.slice(half), ...all.slice(0, half)]] : [0, 1].map((side) => all.filter((_, index) => index % 2 === side));
  return <Drift>{columns.map((column, side) => <Column key={side} projects={column} shown={shown} repeats={few && side === 1} />)}</Drift>;
}
