import Link from "next/link";
import Arrow from "@/components/Arrow";
import WorkList from "@/components/projects/WorkList";
import { projects } from "@/data/projects";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  title: "Work",
  description: `${projects.length} web apps and AI tools by Aayush Singh: what each one does, how it works and where to see it.`,
  path: "/projects",
});

const work = projects.map(({ slug, name, tagline, steps, kinds, liveDemo }) => ({ slug, name, tagline, steps: steps.map(({ title }) => ({ title })), kinds: liveDemo ? [...kinds, "Live demo"] : kinds }));

export default function WorkPage() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="shell">
        <WorkList projects={work}>
          <h1>Work</h1>
          <p>Web apps and AI tools I’ve built on my own and with teammates.</p>
        </WorkList>

        <aside className={styles.table} aria-labelledby="table-heading">
          <div>
            <h2 id="table-heading">The card table on my homepage</h2>
            <p>It isn’t a photo. It’s a small 3D machine with gears and a crank, and you can take it apart.</p>
            <Link className="button" href="/machinery">See how it works <Arrow direction="right" /></Link>
          </div>
          <picture>
            <source type="image/avif" srcSet="/machinery.avif" />
            <img src="/machinery.webp" alt="" width={1230} height={1680} loading="lazy" />
          </picture>
        </aside>
      </div>
    </main>
  );
}
