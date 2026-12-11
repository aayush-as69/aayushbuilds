import ProductEditions from "@/components/ProductEditions";
import Arrow from "@/components/Arrow";
import { ProfileLinks } from "@/components/Footer";
import { projects } from "@/data/projects";
import { education, profile, siteUrl } from "@/data/site";

export const metadata = { alternates: { canonical: "/" } };

const tools = [
  ["Languages", "Python, JavaScript, C"],
  ["Frontend", "React, Next.js, CSS"],
  ["Backend", "Node.js, Express, FastAPI"],
  ["Data & infrastructure", "PostgreSQL, MongoDB, Docker"],
  ["AI & tooling", "LLM APIs, RAG, Git, GitHub Actions"],
];

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  sameAs: [profile.github, profile.linkedin],
  jobTitle: profile.role,
  affiliation: { "@type": "CollegeOrUniversity", name: education.school },
};

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <section id="home" className="hero" aria-labelledby="hero-title">
        <div className="hero-copy"><div className="hero-location meta">{profile.shortLocation}</div>
        <h1 id="hero-title">{profile.name}<span aria-hidden="true">.</span></h1>
        <div className="hero-detail">
          <div>
            <p className="hero-role">I build tools for the person who has to make the call.</p>
            <p className="hero-intro">I’m a CSE student at GCET in Greater Noida. My projects grew out of questions I kept asking at hackathons: which brand rule did this break, who approved this purchase, and where did that decision come from?</p>
            <div className="hero-actions">
              <a className="button" href="#projects">Explore my work <Arrow direction="down" /></a>
              <a className="text-link" href="#contact">Get in touch <Arrow /></a>
            </div>
          </div>
        </div>
          <ProfileLinks />
        </div>
        <ProductEditions products={projects.map(({ slug, name, summary }) => ({ slug, name, summary }))} />
      </section>

      <section id="about" className="home-section split-section" aria-labelledby="about-heading">
        <h2 id="about-heading">About me</h2>
        <div className="copy">
          <p>I’m a Computer Science and Engineering student at {education.school} ({education.years}). I learn by building things end to end, from the first sketch through the database and deployment.</p>
          <p>I’m drawn to software that still works when something goes wrong. With AI, that often means showing where an answer came from and giving someone a clear way to check it.</p>
        </div>
      </section>

      <section id="skills" className="home-section split-section" aria-labelledby="tools-heading">
        <h2 id="tools-heading">What I work with</h2>
        <dl className="tool-list">
          {tools.map(([group, items]) => (
            <div key={group}><dt>{group}</dt><dd>{items}</dd></div>
          ))}
        </dl>
      </section>

      <section id="contact" className="home-section contact" aria-labelledby="contact-heading">
        <div className="meta">Contact</div>
        <h2 id="contact-heading">Have something interesting in mind?</h2>
        <p>I’m open to collaboration and opportunities to build useful software.</p>
        <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email} <Arrow /></a>
      </section>
    </main>
  );
}
