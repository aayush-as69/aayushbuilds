import Image from "next/image";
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
              <Image src={`/laptops/${slug}.webp`} alt="" width={1600} height={1000} sizes="(min-width: 1250px) 350px, (min-width: 1000px) 30vw, (min-width: 600px) 45vw, 90vw" />
            </span>
            <Heading>{name}</Heading>
            <p>{tagline}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
