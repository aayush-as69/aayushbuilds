import Link from "next/link";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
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
      {/* CDIV is 404. */}
      <div className={styles.card} aria-hidden="true"><Engraving slug="star" name="The Star" number="CDIV" /></div>
      </div>
    </main>
  );
}
