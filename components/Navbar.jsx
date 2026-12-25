import Link from "next/link";
import { EditionPicker } from "@/components/Editions";
import NavLinks from "@/components/NavLinks";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/data/site";

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="name" href="/">{profile.name}</Link>
        <nav aria-label="Main navigation"><NavLinks /></nav>
        <div className="switches"><EditionPicker /><SoundToggle /><ThemeToggle /></div>
      </div>
    </header>
  );
}
