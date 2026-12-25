import Link from "next/link";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import ProjectLinks from "@/components/ProjectLinks";
import Gallery from "@/components/projects/Gallery";
import TechFilter, { Row, Stack } from "@/components/projects/TechFilter";
import { technologies, technologiesIn, technologyName } from "@/components/projects/technologies";
import { moreRepos, projects } from "@/data/projects";
import { questions } from "@/data/questions";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  title: "Projects",
  description: `${projects.length} case studies in software and applied AI, ${questions.length} of them with a tool you can try in the browser.`,
  path: "/projects",
});

const repositories = new Set(projects.map(({ github }) => github.toLowerCase().replace(/\/$/, "")));
const related = moreRepos.filter(({ github }) => !repositories.has(github.toLowerCase().replace(/\/$/, "")));
const others = projects.filter(({ slug }) => !questions.some((item) => item.slug === slug));

function Entry({ project, question, as: Heading, className }) {
  const { slug, name, short, context, tech } = project;
  const page = `/projects/${slug}`;
  return (
    <Row uses={technologiesIn(project)} className={className}>
      <Link className={styles.card} data-card={slug} href={page} tabIndex={-1} aria-hidden="true"><Engraving slug={slug} name={name} /></Link>
      <div className={styles.head}>
        <Heading><Link href={page}>{name}</Link></Heading>
        {question && <p className={styles.question}>{question}</p>}
      </div>
      <div className={styles.text}>
        <p>{short.built}</p>
        <ProjectLinks project={project}><Link href={page} aria-label={`${name} case study`}>Case study <Arrow direction="right" /></Link></ProjectLinks>
      </div>
      <div className={styles.facts}>
        <p>{context}</p>
        <p><Stack entries={tech.map((label) => ({ label, name: technologyName(label) }))} /></p>
      </div>
    </Row>
  );
}

export default function ProjectsPage() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <header className={`page-intro ${styles.intro}`}>
        <div className={styles.title}>
          <h1>Projects</h1>
          <p>Software I’ve built on my own and with teammates, with notes on how it works and what I learned.</p>
        </div>
        <Gallery projects={projects} />
      </header>

      <div id="work" className={styles.work}>
        <TechFilter technologies={technologies} total={projects.length}>
          <ul className={styles.list} aria-label="Main projects">
            {questions.map(({ slug, question }) => (
              <Entry key={slug} project={projects.find((project) => project.slug === slug)} question={question} as="h2" className={styles.main} />
            ))}
          </ul>
          <section className={`home-section ${styles.others}`} aria-labelledby="others-heading">
            <h2 id="others-heading">More case studies</h2>
            <ul className={styles.list}>
              {others.map((project) => <Entry key={project.slug} project={project} as="h3" className={styles.other} />)}
            </ul>
          </section>
        </TechFilter>
      </div>

      {related.length > 0 && (
        <section className="split-section home-section" aria-labelledby="more-work">
          <h2 id="more-work">More on GitHub</h2>
          <ul className="repo-list">
            {related.map(({ name, description, github, liveDemo, tech }) => (
              <li key={github}>
                <h3><a href={github}>{name} <Arrow /></a></h3>
                <p>{description}</p>
                <p className={styles.stack}>{tech.join(", ")}</p>
                {liveDemo && <a className="text-link" href={liveDemo} aria-label={`${name} live demo`}>Live demo <Arrow /></a>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
