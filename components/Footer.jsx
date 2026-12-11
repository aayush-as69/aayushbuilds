import Link from "next/link";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./icons";
import { profile } from "@/data/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-line-soft py-10 sm:py-12">
      <div className="container-x">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface font-mono text-xs text-accent"
              >
                A/&gt;
              </span>
              <span>
                Aayush<span className="text-accent">Builds</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-mute">
              Always happy to build something useful — AI tools people can check
              and trust, built from the database up.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:items-end">
            <nav aria-label="Footer navigation">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-mute">
                <li>
                  <Link href="/#projects" className="hover:text-accent">
                    Work
                  </Link>
                </li>
                <li>
                  <Link href="/#about" className="hover:text-accent">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/#skills" className="hover:text-accent">
                    Skills
                  </Link>
                </li>
                <li>
                  <Link href="/#experience" className="hover:text-accent">
                    Experience
                  </Link>
                </li>
                <li>
                  <Link href="/#credentials" className="hover:text-accent">
                    Credentials
                  </Link>
                </li>
                <li>
                  <Link href="/resume" className="inline-flex items-center gap-1 hover:text-accent">
                    <FileText size={13} aria-hidden="true" />
                    Résumé
                  </Link>
                </li>
              </ul>
            </nav>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-mute">
              <li>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                >
                  <GithubIcon size={13} aria-hidden="true" />
                  github.com/{profile.githubHandle}
                  <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                >
                  <LinkedinIcon size={13} aria-hidden="true" />
                  LinkedIn
                  <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                >
                  <Mail size={13} aria-hidden="true" />
                  {profile.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line-soft pt-6 font-mono text-[11px] text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Aayush Singh · AayushBuilds</p>
          <p>B.Tech CSE · Galgotias College of Engineering and Technology</p>
        </div>
      </div>
    </footer>
  );
}
