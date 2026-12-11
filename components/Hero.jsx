"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Download, Terminal as TerminalIcon } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./icons";
import { hero, profile } from "@/data/site";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-line-soft"
    >
      <div
        aria-hidden="true"
        className="grid-bg mask-fade-b pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="container-x relative flex flex-col justify-center pb-16 pt-28 sm:pb-20 sm:pt-32 lg:min-h-[88svh] lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <p className="eyebrow">{hero.eyebrow}</p>

            <h1 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              {hero.titleTop}{" "}
              <span className="text-accent">{hero.titleAccent}</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-mute sm:text-[17px]">
              {hero.copy}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn-primary">
                Explore Projects
                <ArrowDownRight size={16} aria-hidden="true" />
              </a>
              <a
                href={profile.resumePdf}
                download="Aayush-Singh-Resume.pdf"
                className="btn-ghost"
              >
                <Download size={15} aria-hidden="true" />
                Download Résumé
              </a>
              <Link
                href="/resume"
                className="inline-flex min-h-[42px] items-center px-2 font-mono text-xs text-mute transition-colors hover:text-accent"
              >
                View résumé
                <ArrowUpRight size={13} aria-hidden="true" className="ml-1" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line-soft pt-6">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs text-mute transition-colors hover:text-accent"
              >
                <GithubIcon size={14} aria-hidden="true" />
                github.com/{profile.githubHandle}
                <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs text-mute transition-colors hover:text-accent"
              >
                <LinkedinIcon size={14} aria-hidden="true" />
                linkedin.com/in/{profile.linkedinHandle}
                <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
              </a>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] text-accent-soft">
                <span
                  className="dot bg-accent animate-pulse-soft"
                  aria-hidden="true"
                />
                {hero.statusText}
              </span>
            </div>
          </div>

          <EvidenceConsole />
        </div>
      </div>
    </section>
  );
}

function EvidenceConsole() {
  const [activeId, setActiveId] = useState(hero.consoleTabs[0].id);
  const tabRefs = useRef([]);
  const current =
    hero.consoleTabs.find((tab) => tab.id === activeId) || hero.consoleTabs[0];

  const handleKeyDown = (e, idx) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx =
      (idx + delta + hero.consoleTabs.length) % hero.consoleTabs.length;
    setActiveId(hero.consoleTabs[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface2 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <TerminalIcon
            size={14}
            className="text-accent"
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] text-mute">
            aayush@builds:~
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Engineering console views"
          className="flex max-w-full items-center gap-1 overflow-x-auto"
        >
          {hero.consoleTabs.map((tab, idx) => {
            const selected = tab.id === current.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`console-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`console-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`shrink-0 whitespace-nowrap rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  selected
                    ? "border border-accent-border bg-accent-dim text-accent"
                    : "border border-transparent text-mute hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`console-panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`console-tab-${current.id}`}
        className="px-4 py-4 font-mono text-xs leading-relaxed sm:px-5 sm:py-5"
      >
        <p className="text-mute">
          <span className="text-accent">$</span> {current.cmd}
        </p>

        <dl className="mt-4 space-y-2.5 border-t border-line-soft pt-3.5">
          {current.rows.map((row) => (
            <div
              key={row.k}
              className="grid gap-1 sm:grid-cols-[118px_1fr] sm:gap-3"
            >
              <dt className="truncate text-[11px] text-accent-soft">{row.k}</dt>
              <dd className="text-ink">{row.v}</dd>
            </div>
          ))}
        </dl>

        <p className="caret mt-4 text-[11px] text-mute" aria-hidden="true">
          <span className="text-accent">$</span> ready
        </p>
      </div>
    </div>
  );
}
