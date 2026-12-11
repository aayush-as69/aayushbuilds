"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { GithubIcon, LinkedinIcon } from "./icons";
import { profile, navLinks } from "@/data/site";

export default function Navbar({ isSubpage = false }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("projects");
  const [open, setOpen] = useState(false);
  const menuBtnRef = useRef(null);
  const firstMobileLinkRef = useRef(null);
  const wasOpenRef = useRef(false);

  const onHome = !isSubpage && pathname === "/";
  const isWorkRoute = pathname?.startsWith("/projects");
  const isResumeRoute = pathname === "/resume";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy on homepage with bottom-of-page Contact fallback.
  useEffect(() => {
    if (!onHome) return undefined;

    const sectionIds = navLinks.map((l) => l.id);
    const updateActiveFromScroll = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 90) {
        setActive("contact");
        return;
      }

      const targetLine = window.scrollY + window.innerHeight * 0.34;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= targetLine) {
          current = id;
        }
      }
      if (window.scrollY < 160) {
        current = "";
      }
      setActive(current);
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", updateActiveFromScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveFromScroll);
  }, [onHome]);

  // Accessible mobile menu: Escape closes and restores focus to toggle button.
  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuBtnRef.current?.focus();
      }
      return undefined;
    }

    wasOpenRef.current = true;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    firstMobileLinkRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  const resolveHref = (id) => (onHome ? `#${id}` : `/#${id}`);

  const isActiveNav = (id) => {
    if (isWorkRoute && id === "projects") return true;
    if (onHome && active === id) return true;
    return false;
  };

  const linkClass = (id) =>
    `relative py-1.5 text-sm transition-colors duration-150 ${
      isActiveNav(id)
        ? "text-ink font-medium after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:w-full after:bg-accent after:content-['']"
        : "text-mute hover:text-ink"
    }`;

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled || open || !onHome
          ? "border-b border-line bg-overlay backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav
        className="container-x flex h-16 items-center justify-between gap-4"
        aria-label="Primary"
      >
        <Link
          href={onHome ? "#home" : "/"}
          className="flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-tight"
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

        <ul className="hidden items-center gap-7 md:flex">
          {navLinks.map((l) => (
            <li key={l.id}>
              <Link
                href={resolveHref(l.id)}
                className={linkClass(l.id)}
                aria-current={isActiveNav(l.id) ? "page" : undefined}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/resume"
              className={`relative py-1.5 text-sm transition-colors duration-150 ${
                isResumeRoute
                  ? "font-medium text-ink after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:w-full after:bg-accent after:content-['']"
                  : "text-mute hover:text-ink"
              }`}
              aria-current={isResumeRoute ? "page" : undefined}
            >
              Résumé
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile (opens in new tab)"
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-mute transition-colors hover:border-accent-border hover:text-accent sm:flex"
          >
            <GithubIcon size={16} aria-hidden="true" />
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile (opens in new tab)"
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-mute transition-colors hover:border-accent-border hover:text-accent sm:flex"
          >
            <LinkedinIcon size={16} aria-hidden="true" />
          </a>
          <ThemeToggle />
          <button
            type="button"
            ref={menuBtnRef}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-accent-border md:hidden"
          >
            {open ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu — unmounted when closed so offscreen links are never tabbable */}
      {open ? (
        <div
          id="mobile-nav"
          className="border-t border-line-soft bg-overlay backdrop-blur-md md:hidden"
        >
          <ul className="container-x flex flex-col gap-1 py-4">
            {navLinks.map((l, idx) => (
              <li key={l.id}>
                <Link
                  ref={idx === 0 ? firstMobileLinkRef : undefined}
                  href={resolveHref(l.id)}
                  onClick={() => setOpen(false)}
                  aria-current={isActiveNav(l.id) ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[15px] transition-colors ${
                    isActiveNav(l.id)
                      ? "bg-surface2 font-medium text-ink"
                      : "text-mute hover:bg-surface hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/resume"
                onClick={() => setOpen(false)}
                aria-current={isResumeRoute ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-[15px] transition-colors ${
                  isResumeRoute
                    ? "bg-surface2 font-medium text-ink"
                    : "text-mute hover:bg-surface hover:text-ink"
                }`}
              >
                <FileText size={15} aria-hidden="true" />
                Résumé
              </Link>
            </li>
            <li className="mt-2 flex items-center gap-3 border-t border-line-soft px-3 pt-3">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile (opens in new tab)"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-mute hover:text-accent"
              >
                <GithubIcon size={16} aria-hidden="true" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile (opens in new tab)"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-mute hover:text-accent"
              >
                <LinkedinIcon size={16} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
