import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="wordmark" href="/" aria-label="aayushbuilds, home">
          aayushbuilds<span aria-hidden="true">.</span>
        </Link>
        <nav aria-label="Main navigation">
          <NavLinks />
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
