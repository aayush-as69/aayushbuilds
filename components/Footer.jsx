import Link from "next/link";
import { profile } from "@/data/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <span>{profile.name}</span>
        <ul aria-label="Contact and profiles">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><a href={profile.linkedin}>LinkedIn</a></li>
          <li><a href={profile.github}>GitHub</a></li>
          <li><Link href="/resume">Résumé</Link></li>
        </ul>
      </div>
    </footer>
  );
}
