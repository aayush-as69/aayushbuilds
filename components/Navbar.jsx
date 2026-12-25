import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/data/site";

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="name" href="/">{profile.name}</Link>
        <nav aria-label="Main navigation"><NavLinks /></nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
