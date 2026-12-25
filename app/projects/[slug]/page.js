import Link from "next/link";
import { notFound } from "next/navigation";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import ProjectPreview from "@/components/ProjectPreview";
import { tools } from "@/components/Questions";
import QuoteCheck from "@/components/QuoteCheck";
import Contents from "@/components/projects/Contents";
import Flow from "@/components/projects/Flow";
import Neighbours from "@/components/projects/Neighbours";
import { descriptions } from "@/data/cards";
import { claims } from "@/data/evidence";
import { projects } from "@/data/projects";
import { questions } from "@/data/questions";
import { profile, siteUrl } from "@/data/site";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  const title = project.name;
  const description = project.short.built;
  const url = `/projects/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

function Header({ project }) {
  const { slug, name, github, liveDemo, context, status, tech } = project;
  return (
    <header className={styles.header}>
      <Link className={`text-link ${styles.back}`} href="/projects"><Arrow direction="left" /> All projects</Link>
      <h1>{name}</h1>
      <div className={styles.card} data-card={slug} style={{ viewTransitionName: "project-card" }} aria-hidden="true">
        <Engraving slug={slug} name={name} />
      </div>
      <div className={styles.lead}>
        <p>{descriptions[slug]}</p>
        <div className={styles.actions}>
          {liveDemo && <a className="button" href={liveDemo} aria-label={`${name} live demo`}>Live demo <Arrow /></a>}
          <a className={liveDemo ? "text-link" : "button"} href={github} aria-label={`${name} on GitHub`}>GitHub <Arrow /></a>
        </div>
      </div>
      <dl className={styles.facts}>
        <div><dt>How it was built</dt><dd>{context}</dd></div>
        <div><dt>Status</dt><dd>{status}</dd></div>
        <div><dt>Stack</dt><dd>{tech.join(", ")}</dd></div>
      </dl>
    </header>
  );
}

function InShort({ short, context }) {
  const byTeam = /team/i.test(context) && !/solo/i.test(context);
  return (
    <section id="short" aria-labelledby="short-heading">
      <h2 id="short-heading">In short</h2>
      <dl className={styles.short}>
        <div><dt>The problem</dt><dd>{short.problem}</dd></div>
        <div><dt>What {byTeam ? "we" : "I"} built</dt><dd>{short.built}</dd></div>
        <div><dt>What came of it</dt><dd>{short.result}</dd></div>
      </dl>
    </section>
  );
}

function TryTheRule({ name, slug, question, ruleUrl }) {
  const Tool = tools[slug];
  return (
    <section id="try" aria-labelledby="try-heading">
      <h3 id="try-heading" className={styles.question}>{question}</h3>
      <p className={styles.about}>
        The panel runs the rule at the centre of {name}. It’s a small JavaScript port, tested against the original code, so change anything you like. <a href={ruleUrl}>Read the original rule <Arrow /></a>
      </p>
      <Tool />
    </section>
  );
}

function Notes({ items }) {
  return <ul className="article-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

function Folded({ id, title, items }) {
  return (
    <details id={id} className={styles.folded}>
      <summary><h3>{title}</h3><span>{items.length} notes</span></summary>
      <Notes items={items} />
    </details>
  );
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const { name, architecture } = project;
  const question = questions.find((item) => item.slug === slug);
  const checks = claims((item) => item.slug === slug);

  const sections = [
    { id: "short", title: "In short" },
    question && { id: "try", title: "Try the rule" },
    { id: "problem", title: "The problem" },
    { id: "solution", title: "What it does" },
    { id: "architecture", title: "How it works" },
    { id: "results", title: "Results" },
    { id: "reflection", title: "What I learned" },
    { id: "check", title: "Check it yourself" },
  ].filter(Boolean);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name,
    description: project.summary,
    url: `${siteUrl}/projects/${slug}`,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    codeRepository: project.github,
    keywords: project.tech.join(", "),
  };

  return (
    <main id="main" tabIndex={-1} className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <article>
        <Header project={project} />
        <div className={styles.body}>
          <Contents sections={sections} />
          <div className={styles.content}>
            <InShort {...project} />
            {question && <TryTheRule {...question} name={name} />}

            {project.shot && (
              <figure className="case-figure">
                <ProjectPreview project={project} sizes="(min-width: 1250px) 832px, (min-width: 1100px) 66vw, 92vw" />
                <figcaption className={styles.caption}>The first thing you see in {name}.</figcaption>
              </figure>
            )}

            <section id="problem" aria-labelledby="problem-heading">
              <h2 id="problem-heading">The problem</h2>
              <p>{project.problem}</p>
            </section>

            <section id="solution" aria-labelledby="solution-heading">
              <h2 id="solution-heading">What it does</h2>
              <p>{project.solution}</p>
              <Folded id="highlights" title="What’s in it" items={project.highlights} />
            </section>

            <section id="architecture" aria-labelledby="architecture-heading">
              <h2 id="architecture-heading">How it works</h2>
              <p>{architecture.summary}</p>
              <div className={styles.diagram}><Flow stages={architecture.pipeline} label={`How ${name} works, step by step`} /></div>
              <h3 id="decisions" className={styles.subheading}>Decisions behind it</h3>
              <dl className={styles.decisions}>
                {project.decisions.map(({ choice, rationale }) => (
                  <div key={choice}><dt>{choice}</dt><dd>{rationale}</dd></div>
                ))}
              </dl>
              <Folded id="challenges" title="What was hard" items={project.challenges} />
              <Folded id="security" title="Security and limits" items={[...architecture.boundaries, ...project.security]} />
            </section>

            <section id="results" aria-labelledby="results-heading">
              <h2 id="results-heading">Results</h2>
              <Notes items={project.results} />
            </section>

            <section id="reflection" aria-labelledby="reflection-heading">
              <h2 id="reflection-heading">What I learned</h2>
              <p className={styles.reflection}>{project.reflection}</p>
              <h3 id="future" className={styles.subheading}>What’s next</h3>
              <Notes items={project.future} />
            </section>

            <section id="check" aria-labelledby="check-heading">
              <h2 id="check-heading">Check it yourself</h2>
              <p>
                {checks.length === 1 ? "This claim quotes a line" : "Each claim here quotes a line"} from my public repository, fixed at one version so it can’t quietly change. The button downloads the file from GitHub and looks for those words.
              </p>
              <QuoteCheck items={checks} />
            </section>
          </div>
        </div>
      </article>

      <Neighbours previous={projects.at(index - 1)} next={projects[(index + 1) % projects.length]} />
    </main>
  );
}
