import Link from "next/link";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import ProjectLinks from "@/components/ProjectLinks";
import Gallery from "@/components/projects/Gallery";
import TechFilter, { Row, Stack } from "@/components/projects/TechFilter";
import { technologies, technologiesIn } from "@/components/projects/technologies";
import { featured, moreRepos, projects } from "@/data/projects";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  title: "Projects",
  description: `${projects.length} software and AI projects by Aayush Singh: what each one does, how it was built and where to see it.`,
  path: "/projects",
});

const others = projects.filter((project) => !featured.includes(project));

function Entry({ project, as: Heading, className }) {
  const { slug, name, about, context } = project;
  const page = `/projects/${slug}`;
  return (
    <Row uses={technologiesIn(project)} className={className}>
      <Link className={styles.card} data-card={slug} href={page} tabIndex={-1} aria-hidden="true"><Engraving slug={slug} name={name} /></Link>
      <div className={styles.head}>
        <Heading><Link href={page}>{name}</Link></Heading>
      </div>
      <div className={styles.text}>
        <p>{about}</p>
        <ProjectLinks project={project}><Link href={page} aria-label={`Read more about ${name}`}>Read more <Arrow direction="right" /></Link></ProjectLinks>
      </div>
      <div className={styles.facts}>
        <p>{context}</p>
        <p><Stack names={technologiesIn(project)} /></p>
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
          <p>Things I’ve built on my own and with teammates.</p>
        </div>
        <Gallery projects={projects} />
      </header>

      <div id="work" className={styles.work}>
        <TechFilter technologies={technologies} total={projects.length}>
          <ul className={styles.list} aria-label="Main projects">
            {featured.map((project) => <Entry key={project.slug} project={project} as="h2" className={styles.main} />)}
          </ul>
          <section className={`home-section ${styles.others}`} aria-labelledby="others-heading">
            <h2 id="others-heading">More projects</h2>
            <ul className={styles.list}>
              {others.map((project) => <Entry key={project.slug} project={project} as="h3" className={styles.other} />)}
            </ul>
          </section>
        </TechFilter>
      </div>

      <section className="split-section home-section" aria-labelledby="more-work">
        <h2 id="more-work">More on GitHub</h2>
        <ul className="repo-list">
          {moreRepos.map(({ name, description, github, liveDemo }) => (
            <li key={github}>
              <h3><a href={github}>{name} <Arrow /></a></h3>
              <p>{description}</p>
              {liveDemo && <a className="text-link" href={liveDemo} aria-label={`${name} live demo`}>Live demo <Arrow /></a>}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
