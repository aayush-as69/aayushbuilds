import Link from "next/link";
import Engraving from "@/components/Engraving";
import styles from "./Neighbours.module.css";

function Neighbour({ label, project: { slug, name } }) {
  return (
    <Link href={`/projects/${slug}`}>
      <span className={styles.card} data-card={slug} aria-hidden="true"><Engraving slug={slug} name={name} /></span>
      <span><small>{label}</small> <strong>{name}</strong></span>
    </Link>
  );
}

export default function Neighbours({ previous, next }) {
  return (
    <nav className={styles.neighbours} aria-label="More case studies">
      <Neighbour label="Previous project" project={previous} />
      <Neighbour label="Next project" project={next} />
    </nav>
  );
}
