"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Search, X } from "lucide-react";
import { GithubIcon } from "./icons";
import SectionHeader from "./SectionHeader";
import { PROJECT_CATEGORIES, projects } from "@/data/projects";
import { filterProjects } from "@/lib/projectFilter";

export default function Projects() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const featured = projects.find((p) => p.featured) || projects[0];
  const isDefaultView = category === "All" && query.trim() === "";

  const categoryCounts = useMemo(() => {
    const counts = { All: projects.length };
    for (const cat of PROJECT_CATEGORIES) {
      if (cat === "All") continue;
      counts[cat] = projects.filter((p) =>
        (p.categories || []).includes(cat)
      ).length;
    }
    return counts;
  }, []);

  const filteredNonFeatured = useMemo(() => {
    if (isDefaultView) {
      return projects.filter((p) => !p.featured);
    }
    return filterProjects(projects, { category, query });
  }, [category, query, isDefaultView]);

  const visibleCards = isDefaultView
    ? showAll
      ? filteredNonFeatured
      : filteredNonFeatured.slice(0, 6)
    : filteredNonFeatured;

  const hiddenCount = isDefaultView
    ? Math.max(0, filteredNonFeatured.length - 6)
    : 0;

  const resetFilters = () => {
    setCategory("All");
    setQuery("");
  };

  return (
    <section id="projects" className="section-pad border-t border-line-soft">
      <div className="container-x">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="01"
            eyebrow="Selected Work"
            title="Things I've built & shipped."
            description="Each project started with a real annoyance I wanted to solve — built around checkable evidence, deterministic rules, and people making the final call."
            className="max-w-2xl"
          />

          <div className="w-full lg:max-w-xs">
            <label htmlFor="project-search" className="sr-only">
              Search projects by name, problem, or technology
            </label>
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"
              />
              <input
                id="project-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stack or project (e.g. FastAPI)"
                className="min-h-[42px] w-full rounded-lg border border-line bg-surface pl-9 pr-9 font-mono text-xs text-ink placeholder:text-mute focus:border-accent focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-mute hover:text-ink"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Category filters */}
        <div
          className="mt-6 flex flex-wrap items-center gap-2 border-b border-line-soft pb-6"
          role="group"
          aria-label="Filter projects by category"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? "border-accent-border bg-accent-dim text-accent"
                    : "border-line bg-surface text-mute hover:border-accent-border hover:text-ink"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] ${
                    active ? "text-accent-soft" : "text-mute"
                  }`}
                >
                  {categoryCounts[cat] ?? 0}
                </span>
              </button>
            );
          })}

          <span
            aria-live="polite"
            className="ml-auto font-mono text-[11px] text-mute"
          >
            {isDefaultView
              ? `${projects.length} verified builds`
              : `${filteredNonFeatured.length} of ${projects.length} matching`}
          </span>
        </div>

        {/* Flagship featured build shown prominently in default view */}
        {isDefaultView && featured ? (
          <article className="panel mt-8 grid overflow-hidden lg:grid-cols-[1.12fr_0.88fr]">
            <div className="flex flex-col p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs text-accent">
                  {featured.number}
                </span>
                <span className="rounded border border-accent-border bg-accent-dim px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                  Featured Flagship
                </span>
                <span className="font-mono text-[11px] text-mute">
                  {featured.context}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-semibold text-ink sm:text-3xl">
                <Link
                  href={`/projects/${featured.slug}`}
                  className="transition-colors hover:text-accent"
                >
                  {featured.name}
                </Link>
              </h3>
              <p className="mt-1 text-sm font-medium text-accent-soft sm:text-base">
                {featured.tagline}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-mute sm:text-[15px]">
                {featured.description}
              </p>

              <p className="mt-4 border-l-2 border-accent-border pl-3.5 text-xs leading-relaxed text-mute">
                <strong className="font-medium text-ink">Problem solved: </strong>
                {featured.problem}
              </p>

              <ul className="mt-5 flex flex-wrap gap-1.5">
                {featured.tech.slice(0, 7).map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
                {featured.tech.length > 7 ? (
                  <li className="chip">+{featured.tech.length - 7} more</li>
                ) : null}
              </ul>

              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-6">
                <p className="flex basis-full items-center gap-2 pb-1 font-mono text-[11px] text-accent-soft">
                  <span
                    className="dot bg-accent animate-pulse-soft"
                    aria-hidden="true"
                  />
                  {featured.status}
                </p>
                <Link
                  href={`/projects/${featured.slug}`}
                  className="btn-sm-accent"
                >
                  Read case study
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
                {featured.liveDemo ? (
                  <a
                    href={featured.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sm"
                  >
                    Live demo
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ) : null}
                <a
                  href={featured.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sm"
                >
                  <GithubIcon size={13} aria-hidden="true" />
                  GitHub
                </a>
              </div>
            </div>

            {featured.shot ? (
              <div className="flex items-center border-t border-line-soft bg-surface2 p-5 sm:p-7 lg:border-l lg:border-t-0">
                <Link
                  href={`/projects/${featured.slug}`}
                  className="group relative block aspect-[16/10] w-full overflow-hidden rounded-lg border border-line bg-bg transition-colors hover:border-accent"
                >
                  <Image
                    src={featured.shot}
                    alt={`${featured.name} product workspace preview`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 480px, 92vw"
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </Link>
              </div>
            ) : null}
          </article>
        ) : null}

        {/* Grid of matching or flagship projects */}
        {visibleCards.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {visibleCards.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <div className="panel mt-8 p-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-soft">
              No matching builds
            </p>
            <p className="mt-2 text-sm text-mute">
              No projects match &ldquo;{query}&rdquo; in {category}.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-sm-accent mt-5"
            >
              Reset filters
            </button>
          </div>
        )}

        {hiddenCount > 0 ? (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="btn-ghost font-mono text-xs"
            >
              {showAll
                ? "Show fewer projects"
                : `Show all ${projects.length} projects (+${hiddenCount} more)`}
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`transition-transform duration-200 ${
                  showAll ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ProjectCard({ project }) {
  const visibleTech = project.tech.slice(0, 5);
  const extraTech = project.tech.length - visibleTech.length;

  return (
    <article className="panel group flex h-full flex-col overflow-hidden transition-colors duration-150 hover:border-accent-border">
      {project.shot ? (
        <Link
          href={`/projects/${project.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-line-soft bg-surface2"
          tabIndex={-1}
          aria-hidden="true"
        >
          <Image
            src={project.shot}
            alt=""
            fill
            sizes="(min-width: 768px) 520px, 94vw"
            className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
      ) : null}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
            <span className="text-accent">{project.number}</span>
            <span className="mx-1.5 text-line" aria-hidden="true">
              /
            </span>
            {project.category}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-accent-soft">
            <span
              className={`dot ${project.liveDemo ? "bg-accent" : "bg-accent-soft"}`}
              aria-hidden="true"
            />
            {project.status}
          </span>
        </div>

        <h3 className="mt-3 text-xl font-semibold text-ink">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors hover:text-accent"
          >
            {project.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-accent-soft">{project.tagline}</p>

        <p className="mt-3 text-sm leading-relaxed text-mute">
          {project.summary}
        </p>

        <p className="mt-3 text-xs leading-relaxed text-mute">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
            Problem:{" "}
          </span>
          {project.problem}
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {visibleTech.map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
          {extraTech > 0 ? <li className="chip">+{extraTech}</li> : null}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <Link href={`/projects/${project.slug}`} className="btn-sm-accent">
            Case study
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sm"
          >
            <GithubIcon size={12} aria-hidden="true" />
            GitHub
          </a>
          {project.liveDemo ? (
            <a
              href={project.liveDemo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sm"
            >
              Demo
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
