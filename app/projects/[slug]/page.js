import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ShieldAlert } from "lucide-react";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import CaseStudyDiagram from "@/components/CaseStudyDiagram";
import { GithubIcon } from "@/components/icons";
import { projects } from "@/data/projects";
import { profile, siteUrl } from "@/data/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  const title = `${project.name} — ${project.tagline}`;

  return {
    title,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title,
      description: project.summary,
      url: `/projects/${project.slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.summary,
    },
  };
}

const SECTION_NAV = [
  { id: "problem", label: "A. Problem" },
  { id: "solution", label: "B. Solution" },
  { id: "architecture", label: "C. Architecture" },
  { id: "decisions", label: "D. Decisions" },
  { id: "challenges", label: "E. Challenges" },
  { id: "security", label: "F. Security" },
  { id: "results", label: "G. Results" },
  { id: "future", label: "H. Next Steps" },
];

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const prevProject = projects[(index - 1 + projects.length) % projects.length];
  const nextProject = projects[(index + 1) % projects.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.summary,
    url: `${siteUrl}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: profile.name,
      url: siteUrl,
    },
    codeRepository: project.github,
    programmingLanguage: project.tech,
    keywords: project.tech.join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SubpageHeader />
      <main id="main" className="pt-16">
        <article className="container-x py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-mute">
            <Link href="/" className="transition-colors hover:text-accent">
              Home
            </Link>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            <Link
              href="/#projects"
              className="transition-colors hover:text-accent"
            >
              Work
            </Link>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            <span className="text-ink">{project.name}</span>
          </nav>

          <header className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="eyebrow">
                  {project.number} · {project.category}
                </p>
                {project.context ? (
                  <span className="chip">{project.context}</span>
                ) : null}
              </div>

              <h1 className="mt-4 text-3xl font-semibold text-ink sm:text-5xl">
                {project.name}
              </h1>
              <p className="mt-2.5 text-lg font-medium text-accent-soft">
                {project.tagline}
              </p>
              <p className="mt-4 text-base leading-relaxed text-mute">
                {project.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-accent-soft">
                  <span
                    className={`dot ${
                      project.liveDemo
                        ? "bg-accent animate-pulse-soft"
                        : "bg-accent-soft"
                    }`}
                    aria-hidden="true"
                  />
                  {project.status}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sm"
                >
                  <GithubIcon size={14} aria-hidden="true" />
                  View repository
                </a>
                {project.liveDemo ? (
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sm-accent"
                  >
                    Open live demo
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technology stack">
                {project.tech.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            {project.shot ? (
              <div className="panel overflow-hidden bg-surface2 p-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-line">
                  <Image
                    src={project.shot}
                    alt={`${project.name} workspace screenshot`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 500px, 94vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            ) : null}
          </header>

          {/* In-page section index */}
          <nav
            aria-label="Case study sections"
            className="mt-10 flex flex-wrap gap-2 border-y border-line-soft py-4"
          >
            {SECTION_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[11px] text-mute transition-colors hover:border-accent-border hover:text-accent"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-10 space-y-12">
            {/* A & B: Problem and Solution */}
            <div className="grid gap-8 lg:grid-cols-2">
              <section id="problem" data-anchor="true" className="panel p-6">
                <p className="eyebrow">A · Problem</p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  Why existing workflows fail
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-mute sm:text-[15px]">
                  {project.problem}
                </p>
              </section>

              <section id="solution" data-anchor="true" className="panel p-6">
                <p className="eyebrow">B · Solution</p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  How {project.name} works
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-mute sm:text-[15px]">
                  {project.solution}
                </p>
              </section>
            </div>

            {/* Key capabilities */}
            <section aria-labelledby="capabilities-heading">
              <h2
                id="capabilities-heading"
                className="font-mono text-xs uppercase tracking-[0.18em] text-accent-soft"
              >
                Implemented capabilities
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {project.highlights.map((highlight, i) => (
                  <li
                    key={highlight}
                    className="panel-inset flex gap-3 p-4"
                  >
                    <span className="pt-0.5 font-mono text-xs text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-relaxed text-mute">
                      {highlight}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* C. Architecture */}
            <section id="architecture" data-anchor="true">
              <p className="eyebrow">C · Architecture</p>
              <h2 className="mt-2 text-2xl font-semibold text-ink">
                System flow &amp; trust boundaries
              </h2>
              <div className="mt-4">
                <CaseStudyDiagram architecture={project.architecture} />
              </div>
            </section>

            {/* D. Engineering Decisions */}
            {project.decisions?.length ? (
              <section id="decisions" data-anchor="true">
                <p className="eyebrow">D · Engineering Decisions</p>
                <h2 className="mt-2 text-2xl font-semibold text-ink">
                  Key architectural choices &amp; trade-offs
                </h2>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {project.decisions.map((item) => (
                    <div key={item.choice} className="panel p-5">
                      <h3 className="text-base font-semibold leading-snug text-ink">
                        {item.choice}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-mute">
                        {item.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* E. Challenges & F. Security */}
            <div className="grid gap-6 lg:grid-cols-2">
              {project.challenges?.length ? (
                <section id="challenges" data-anchor="true" className="panel p-6">
                  <p className="eyebrow">E · Challenges</p>
                  <h2 className="mt-2 text-xl font-semibold text-ink">
                    Implementation difficulties &amp; fixes
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {project.challenges.map((challenge) => (
                      <li
                        key={challenge}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-mute"
                      >
                        <ShieldAlert
                          size={15}
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-accent-soft"
                        />
                        <span>{challenge}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {project.security?.length ? (
                <section id="security" data-anchor="true" className="panel p-6">
                  <p className="eyebrow">F · Security &amp; Reliability</p>
                  <h2 className="mt-2 text-xl font-semibold text-ink">
                    Verified protections &amp; failure handling
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {project.security.map((ctrl) => (
                      <li
                        key={ctrl}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-mute"
                      >
                        <CheckCircle2
                          size={15}
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-accent"
                        />
                        <span>{ctrl}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>

            {/* G. Results & H. Future Improvements */}
            <div className="grid gap-6 lg:grid-cols-2">
              {project.results?.length ? (
                <section id="results" data-anchor="true" className="panel p-6">
                  <p className="eyebrow">G · Results &amp; Verification</p>
                  <h2 className="mt-2 text-xl font-semibold text-ink">
                    Measured outcomes &amp; CI evidence
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {project.results.map((res) => (
                      <li
                        key={res}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-mute"
                      >
                        <span className="dot mt-[8px] bg-accent" aria-hidden="true" />
                        <span>{res}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section id="future" data-anchor="true" className="panel p-6">
                <p className="eyebrow">H · Retrospective &amp; Next Steps</p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  Lessons learned &amp; future improvements
                </h2>
                {project.reflection ? (
                  <p className="mt-3 text-sm leading-relaxed text-mute">
                    {project.reflection}
                  </p>
                ) : null}
                {project.future?.length ? (
                  <ul className="mt-4 space-y-2 border-t border-line-soft pt-4">
                    {project.future.map((step) => (
                      <li
                        key={step}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-mute"
                      >
                        <span className="dot mt-[8px] bg-accent-soft" aria-hidden="true" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            </div>
          </div>

          <nav
            aria-label="Case study pagination"
            className="mt-14 grid gap-4 border-t border-line-soft pt-8 sm:grid-cols-3 sm:items-center"
          >
            <Link
              href={`/projects/${prevProject.slug}`}
              className="group text-left"
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                Previous
              </span>
              <span className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink transition-colors group-hover:text-accent">
                <ArrowLeft size={14} aria-hidden="true" />
                {prevProject.name}
              </span>
            </Link>

            <Link
              href="/#projects"
              className="inline-flex items-center justify-start font-mono text-xs text-mute transition-colors hover:text-accent sm:justify-center"
            >
              All projects ({projects.length})
            </Link>

            <Link
              href={`/projects/${nextProject.slug}`}
              className="group text-left sm:text-right"
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                Next
              </span>
              <span className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink transition-colors group-hover:text-accent">
                {nextProject.name}
                <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </nav>
        </article>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
