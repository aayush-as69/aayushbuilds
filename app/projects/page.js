import Arrow from "@/components/Arrow";
import Link from "next/link";
import ProjectLinks from "@/components/ProjectLinks";
import ProjectPreview from "@/components/ProjectPreview";
import { moreRepos, projects } from "@/data/projects";

export const metadata = {
  title: "Projects",
  description: "Software and applied AI projects by Aayush Singh.",
  alternates: { canonical: "/projects" },
};

const repositories = new Set(projects.map(({ github }) => github.toLowerCase().replace(/\/$/, "")));
const related = moreRepos.filter(({ github }) => !repositories.has(github.toLowerCase().replace(/\/$/, "")));

export default function ProjectsPage() {
  return (
    <main id="main" tabIndex={-1} className="shell archive">
      <header className="page-intro">
        <h1>Projects</h1>
        <p>Software I’ve built on my own and with teammates, with notes on how it works and what I learned.</p>
      </header>
      <ul className="archive-list" aria-label="Project case studies">
        {projects.map((project) => (
          <li key={project.slug} className="archive-row">
            <Link className="archive-image" href={`/projects/${project.slug}`} aria-label={`View ${project.name} case study`}>
              <ProjectPreview project={project} sizes="(min-width: 640px) 250px, 90vw" />
            </Link>
            <div>
              <p className="meta">{project.category}</p>
              <h2><Link href={`/projects/${project.slug}`}>{project.name} <Arrow /></Link></h2>
              <p>{project.summary}</p>
              <p className="tech-line">{project.tech.slice(0, 4).join(" · ")}</p>
              <ProjectLinks project={project} />
            </div>
          </li>
        ))}
      </ul>
      {related.length > 0 && (
        <section className="split-section home-section" aria-labelledby="more-work">
          <h2 id="more-work">More on GitHub</h2>
          <ul className="repo-list">
            {related.map((project) => (
              <li key={project.github}>
                <h3><a href={project.github}>{project.name} <Arrow /></a></h3>
                <p>{project.description}</p>
                <p className="tech-line">{project.tech.slice(0, 4).join(" · ")}</p>
                {project.liveDemo && <a className="text-link" href={project.liveDemo} aria-label={`${project.name} live demo`}>Live demo <Arrow /></a>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
