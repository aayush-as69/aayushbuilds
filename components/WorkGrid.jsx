import Link from "next/link";
import styles from "./WorkGrid.module.css";

// Each project as a picture, its name and one line. The whole tile is a single link.
export default function WorkGrid({ projects, as: Heading = "h3" }) {
  return (
    <ul className={styles.grid}>
      {projects.map(({ slug, name, tagline }) => (
        <li key={slug}>
          <Link href={`/projects/${slug}`}>
            <span className={styles.picture} data-picture={slug}>
              <img src={`/laptops/small/${slug}.webp`} alt="" width={720} height={450} loading="lazy" decoding="async" />
            </span>
            <Heading>{name}</Heading>
            <p>{tagline}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
