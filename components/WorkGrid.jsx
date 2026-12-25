import Link from "next/link";
import Laptop from "@/components/Laptop";
import styles from "./WorkGrid.module.css";

// Each project as a laptop, its name and one line. The link covers the whole tile, apart from the play button. Where the
// page is `seasonal`, frost covers the screens in winter until someone gets to them.
export default function WorkGrid({ projects, as: Heading = "h3", seasonal = false }) {
  return (
    <ul className={styles.grid}>
      {projects.map(({ slug, name, tagline, steps }) => (
        <li key={slug}>
          <Laptop slug={slug} name={name} titles={steps.map(({ title }) => title)} shuts seasonal={seasonal}>
            <img src={`/laptops/small/${slug}.webp`} alt="" width={720} height={450} loading="lazy" decoding="async" />
          </Laptop>
          <Link href={`/projects/${slug}`}>
            <Heading>{name}</Heading>
            <p>{tagline}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
