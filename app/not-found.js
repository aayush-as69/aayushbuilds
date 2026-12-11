import Arrow from "@/components/Arrow";
import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <header className="page-intro missing-page">
        <p className="meta">404</p>
        <h1>Page not found</h1>
        <div className="hero-actions">
          <Link className="button" href="/">Back to portfolio</Link>
          <Link className="text-link" href="/projects">Browse projects <Arrow /></Link>
        </div>
      </header>
    </main>
  );
}
