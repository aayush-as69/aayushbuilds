import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import ProjectLinks from "@/components/ProjectLinks";
import { featured } from "@/data/projects";
import styles from "./Featured.module.css";

export default function Featured() {
  return (
    <ul className={styles.list}>
      {featured.map((project) => {
        const { slug, name, about, context, shot, shotWidth = 1200, shotHeight = 750 } = project;
        const page = `/projects/${slug}`;
        return (
          <li key={slug} id={slug}>
            <Link className={styles.shot} href={page} tabIndex={-1} aria-hidden="true">
              <Image src={shot} alt="" width={shotWidth} height={shotHeight} sizes="(min-width: 1250px) 610px, (min-width: 760px) 50vw, 90vw" />
            </Link>
            <div className={styles.text}>
              <h3><Link href={page}>{name}</Link></h3>
              <p>{about}</p>
              <p className={styles.context}>{context}</p>
              <ProjectLinks project={project}><Link href={page} aria-label={`Read more about ${name}`}>Read more <Arrow direction="right" /></Link></ProjectLinks>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
