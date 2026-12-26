import Link from "next/link";
import { notFound } from "next/navigation";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import Laptop from "@/components/Laptop";
import Seal from "@/components/Seal";
import Neighbours from "@/components/projects/Neighbours";
import WakeDemo from "@/components/projects/WakeDemo";
import Try from "@/components/try";
import { numeral } from "@/data/cards";
import { projects } from "@/data/projects";
import { profile, siteUrl } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  return pageMetadata({ title: project.name, description: project.about, path: `/projects/${slug}`, type: "article" });
}

function Header({ project: { slug, name, about, github, liveDemo, context, tech, result } }) {
  return (
    <header className={styles.header}>
      <Link className={`text-link ${styles.back}`} href="/projects"><Arrow direction="left" /> All work</Link>
      <h1>{name}</h1>
      <div className={styles.card} data-card={slug} style={{ viewTransitionName: "project-card" }} aria-hidden="true">
        <Engraving slug={slug} name={name} />
      </div>
      <div className={styles.lead}>
        <p>{about}</p>
        <div className={`actions ${styles.actions}`}>
          {liveDemo && <a className="button" href={liveDemo} aria-label={`${name} live demo`}>Live demo <Arrow /></a>}
          <a className="text-link needs-script" href="#try">Try an example <Arrow direction="down" /></a>
          <a className={liveDemo ? "text-link" : "button"} href={github} aria-label={`${name} on GitHub`}>GitHub <Arrow /></a>
        </div>
        {liveDemo?.includes(".onrender.com") && (
          <p className={styles.wait}>The demo can take a minute to wake up. <a href="#walkthrough">See how it works</a> while you wait.<WakeDemo url={liveDemo} /></p>
        )}
      </div>
      {result && (
        <div className={styles.result}>
          <Seal number={result.rank} />
          <p><strong>{result.title}</strong> {result.event}. <a href={result.proof}>See the official rankings<Arrow /></a></p>
        </div>
      )}
      <dl className={styles.facts}>
        <div><dt>How it was built</dt><dd>{context}</dd></div>
        <div><dt>Made with</dt><dd>{tech.join(", ")}</dd></div>
      </dl>
    </header>
  );
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const { name, about, problem, steps, build, learned, now, github, tech, result } = project;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name,
    description: about,
    url: `${siteUrl}/projects/${slug}`,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    codeRepository: github,
    keywords: tech.join(", "),
    award: result && `${result.title}, ${result.event}`,
  };

  return (
    <main id="main" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <article className={styles.article}>
        <div className="shell"><Header project={project} /></div>

        <div className={styles.picture} id="walkthrough">
          <Laptop slug={slug} name={name} titles={steps.map(({ title }) => title)} style={{ viewTransitionName: "project-picture" }}>
            {/* Phones get the small one unless their screen is very sharp. */}
            <img
              src={`/laptops/${slug}.webp`} srcSet={`/laptops/small/${slug}.webp 720w, /laptops/${slug}.webp 1600w`} sizes="(min-width: 1000px) 960px, 66vw"
              alt={`${name} open on a laptop`} width={1600} height={1000} fetchPriority="high"
            />
          </Laptop>
        </div>

        <div className={`shell ${styles.story}`}>
          <section className="split copy" aria-labelledby="problem-heading">
            <h2 id="problem-heading">The problem</h2>
            <p>{problem}</p>
          </section>

          <section aria-labelledby="steps-heading">
            <h2 id="steps-heading">How it works</h2>
            <ol className={styles.steps}>
              {steps.map(({ title, text }, step) => (
                <li key={title}>
                  <span className={styles.number} aria-hidden="true">{numeral(step + 1)}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="split needs-script" id="try" aria-labelledby="try-heading">
            <div>
              <h2 id="try-heading">Try it yourself</h2>
              <p className={styles.hint}>A small example with made-up details.</p>
            </div>
            <Try slug={slug} />
          </section>

          <section aria-labelledby="build-heading">
            <h2 id="build-heading">How {build.team ? "we" : "I"} built it</h2>
            <div className={styles.build}>
              <div><h3>The hardest part</h3><p>{build.hardest}</p></div>
              <div><h3>The choice {build.team ? "we" : "I"} made</h3><p>{build.choice}</p></div>
              <div><h3>How it turned out</h3><p>{build.outcome}</p></div>
            </div>
          </section>

          <section className="split copy" aria-labelledby="learned-heading">
            <h2 id="learned-heading">What I learned</h2>
            <p>{learned}</p>
          </section>

          <section className="split copy" aria-labelledby="now-heading">
            <h2 id="now-heading">Where it is now</h2>
            <p>{now}</p>
          </section>
        </div>
      </article>

      <div className="shell"><Neighbours previous={projects.at(index - 1)} next={projects[(index + 1) % projects.length]} /></div>
    </main>
  );
}
