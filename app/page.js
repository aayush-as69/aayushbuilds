import Link from "next/link";
import Arrow from "@/components/Arrow";
import { ProfileLinks } from "@/components/Footer";
import Featured from "@/components/Featured";
import ProductEditions from "@/components/ProductEditions";
import { filterUrl, technologies, technologyName } from "@/components/projects/technologies";
import { projects } from "@/data/projects";
import { education, profile, resumeData, siteUrl } from "@/data/site";

export const metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  sameAs: [profile.github, profile.linkedin],
  jobTitle: profile.role,
  affiliation: { "@type": "CollegeOrUniversity", name: education.school },
};

function Skill({ name }) {
  const url = filterUrl(name);
  if (!url) return <span>{name}</span>;
  const { count } = technologies.find((item) => item.name === technologyName(name));
  return <Link href={url}>{name} <small>{count}<span className="unseen">{count === 1 ? " project" : " projects"}</span></small></Link>;
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <section id="home" className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">{profile.name}<span aria-hidden="true">.</span></h1>
          <p className="hero-role">I build web apps and AI tools.</p>
          <p className="hero-intro">I’m a Computer Science student at GCET in Greater Noida, and I’m looking for a software engineering internship.</p>
          <div className="hero-actions">
            <a className="button" href="#projects">See my projects <Arrow direction="down" /></a>
            <a className="text-link" href="#contact">Get in touch <Arrow /></a>
          </div>
          <ProfileLinks />
        </div>
        <ProductEditions products={projects.map(({ slug, name, tagline }) => ({ slug, name, tagline }))} />
      </section>

      <section id="projects" className="home-section" aria-labelledby="projects-heading">
        <h2 id="projects-heading">Projects</h2>
        <Featured />
        <Link className="text-link" href="/projects">All {projects.length} projects <Arrow direction="right" /></Link>
      </section>

      <section id="about" className="home-section split-section" aria-labelledby="about-heading">
        <h2 id="about-heading">About me</h2>
        <div className="copy">
          <p>As a kid I used to look at a small calendar that listed different kinds of engineers. I’m now studying to be one of them, in Computer Science at {education.school} ({education.years}).</p>
          <p>I learn by building things end to end, from the first sketch to the database and deployment.</p>
        </div>
      </section>

      <section id="skills" className="home-section split-section" aria-labelledby="tools-heading">
        <div>
          <h2 id="tools-heading">What I work with</h2>
          <p className="tool-note">The numbers count the projects here that use each one. Pick one to see them.</p>
        </div>
        <dl className="tool-list">
          {resumeData.skillCategories.map(({ name, items }) => (
            <div key={name}><dt>{name}</dt><dd>{items.map((item) => <Skill key={item} name={item} />)}</dd></div>
          ))}
        </dl>
      </section>

      <section id="contact" className="home-section contact late" aria-labelledby="contact-heading">
        <h2 id="contact-heading">Have a question for me?</h2>
        <p>I’m looking for a software engineering internship, and I’m always glad to talk about a project or a hackathon.</p>
        <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email} <Arrow /></a>
      </section>
    </main>
  );
}
