import Gallery from "@/components/projects/Gallery";
import WorkList from "@/components/projects/WorkList";
import { projects } from "@/data/projects";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  title: "Work",
  description: `${projects.length} web apps and AI tools by Aayush Singh: what each one does, how it works and where to see it.`,
  path: "/projects",
});

export default function WorkPage() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="shell">
        <header className={`page-intro ${styles.intro}`}>
          <div>
            <h1>Work</h1>
            <p>Web apps and AI tools I’ve built on my own and with teammates.</p>
          </div>
          <Gallery projects={projects} />
        </header>
        <div className={styles.grid}><WorkList projects={projects.map(({ slug, name, tagline, steps, kinds, liveDemo }) => ({ slug, name, tagline, steps: steps.map(({ title }) => ({ title })), kinds: liveDemo ? [...kinds, "Live demo"] : kinds }))} /></div>
      </div>
    </main>
  );
}
