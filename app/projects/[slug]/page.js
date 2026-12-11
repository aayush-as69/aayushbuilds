import Arrow from "@/components/Arrow";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectPreview from "@/components/ProjectPreview";
import ProjectLinks from "@/components/ProjectLinks";
import { projects } from "@/data/projects";
import { profile, siteUrl } from "@/data/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  const title = project.name;
  const description = project.summary;
  const url = `/projects/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

function Notes({ items }) {
  return <ul className="article-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.summary,
    url: `${siteUrl}/projects/${slug}`,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    codeRepository: project.github,
    keywords: project.tech.join(", "),
  };

  return (
    <main id="main" tabIndex={-1} className="shell case-study">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <article>
        <header className="page-intro case-intro">
          <Link className="text-link back-link" href="/projects"><Arrow direction="left" /> All projects</Link>
          <p className="meta">{project.category}</p>
          <h1>{project.name}</h1>
          <p className="case-summary">{project.summary}</p>
          <p className="case-context">{project.context}</p>
          <ProjectLinks project={project} />
          <p className="tech-line">{project.tech.join(" · ")}</p>
        </header>

        {project.shot && (
          <figure className="case-figure">
            <ProjectPreview project={project} priority sizes="(min-width: 1250px) 1120px, 92vw" />
            <figcaption className="meta">{project.name} product preview</figcaption>
          </figure>
        )}

        <div className="article-body">
          <section id="problem">
            <h2>The problem</h2>
            <p>{project.problem}</p>
          </section>
          <section id="solution">
            <h2>What I built</h2>
            <p>{project.solution}</p>
            <Notes items={project.highlights} />
          </section>
          <section id="architecture">
            <h2>Technical approach</h2>
            <p>{project.architecture.summary}</p>
            <ol className="system-flow" aria-label="System data flow">
              {project.architecture.pipeline.map(({ stage, detail }) => (
                <li key={stage}>
                  <h3>{stage.replace(/^\d+\s+/, "")}</h3>
                  <p>{detail}</p>
                </li>
              ))}
            </ol>
            <h3 id="decisions">Engineering decisions</h3>
            <dl className="decision-list">
              {project.decisions.map(({ choice, rationale }) => (
                <div key={choice}><dt>{choice}</dt><dd>{rationale}</dd></div>
              ))}
            </dl>
            <h3 id="challenges">Implementation challenges</h3>
            <Notes items={project.challenges} />
            <h3 id="security">Security and reliability</h3>
            <Notes items={[...project.architecture.boundaries, ...project.security]} />
          </section>
          <section id="results">
            <h2>Outcome</h2>
            <p>{project.status}</p>
            <Notes items={project.results} />
            <h3 id="future">What I would revisit</h3>
            {project.reflection && <p>{project.reflection}</p>}
            <Notes items={project.future} />
          </section>
        </div>
      </article>

      <nav className="case-pagination" aria-label="More case studies">
        <Link href={`/projects/${previous.slug}`}><small>Previous project</small><strong><Arrow direction="left" />{previous.name}</strong></Link>
        <Link href={`/projects/${next.slug}`}><small>Next project</small><strong>{next.name}<Arrow direction="right" /></strong></Link>
      </nav>
    </main>
  );
}
