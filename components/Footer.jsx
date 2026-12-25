import Arrow from "@/components/Arrow";
import Link from "next/link";
import { profile } from "@/data/site";

export function ProfileLinks({ children }) {
  return (
    <ul className="link-list" aria-label="Profiles and résumé">
      <li><a href={profile.github}>GitHub <Arrow /></a></li>
      <li><a href={profile.linkedin}>LinkedIn <Arrow /></a></li>
      <li><Link href="/resume">Résumé <Arrow direction="right" /></Link></li>
      {children}
    </ul>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <span>© {new Date().getUTCFullYear()} {profile.name}</span>
        <ProfileLinks>
          <li><Link href="/evidence">Evidence <Arrow direction="right" /></Link></li>
          <li><a href={`${profile.github}/aayushbuilds`}>This site’s code <Arrow /></a></li>
        </ProfileLinks>
      </div>
    </footer>
  );
}
