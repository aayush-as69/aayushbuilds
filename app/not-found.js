import Link from "next/link";
import Arrow from "@/components/Arrow";
import DrawCard from "@/components/DrawCard";
import { projects } from "@/data/projects";
import styles from "./not-found.module.css";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1}>
      <div className={`shell ${styles.page}`}>
      <header className="page-intro">
        <h1>Page not found</h1>
        <p>That card isn’t in the deck. The link may be old or mistyped.</p>
        <div className="actions">
          <Link className="button" href="/">Go to the homepage</Link>
          <Link className="text-link" href="/projects">See all my work <Arrow direction="right" /></Link>
        </div>
      </header>
      <DrawCard cards={projects.map(({ slug, name, tagline }) => ({ slug, name, tagline }))} />
      </div>
    </main>
  );
}
