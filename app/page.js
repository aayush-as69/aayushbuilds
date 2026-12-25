import Link from "next/link";
import Arrow from "@/components/Arrow";
import Calendar from "@/components/Calendar";
import { ProfileLinks } from "@/components/Footer";
import ProductEditions from "@/components/ProductEditions";
import Questions from "@/components/Questions";
import QuoteCheck from "@/components/QuoteCheck";
import { filterUrl, technologies } from "@/components/projects/technologies";
import { claims, evidence } from "@/data/evidence";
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
  const { count } = technologies.find((item) => item.name === name);
  return <Link href={url}>{name} <small>{count}<span className="unseen">{count === 1 ? " project" : " projects"}</span></small></Link>;
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <section id="home" className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">{profile.name}<span aria-hidden="true">.</span></h1>
          <p className="hero-role">I build tools for the person who has to make the call.</p>
          <p className="hero-intro">I’m a CSE student at GCET in Greater Noida, looking for a software engineering internship. My projects grew out of questions I kept asking at hackathons, and you can try five of them below.</p>
          <div className="hero-actions">
            <a className="button" href="#projects">Explore my work <Arrow direction="down" /></a>
            <a className="text-link" href="#contact">Get in touch <Arrow /></a>
          </div>
          <ProfileLinks />
        </div>
        <ProductEditions products={projects.map(({ slug, name, summary }) => ({ slug, name, summary }))} />
      </section>

      <section id="projects" className="home-section questions" aria-labelledby="questions-heading">
        <header>
          <h2 id="questions-heading">Five questions my projects answer</h2>
          <p>Each panel runs the rule at the centre of that project. They’re small JavaScript ports, tested against the original code, so change anything you like and see what happens.</p>
        </header>
        <Questions />
      </section>

      <section id="evidence" className="home-section evidence" aria-labelledby="evidence-heading">
        <header>
          <h2 id="evidence-heading">The same rule applies to me</h2>
          <p>You shouldn’t have to take a portfolio’s word for it. Each claim here quotes a line from one of my public repositories. The button downloads those files from GitHub and looks for every quote.</p>
        </header>
        <QuoteCheck items={claims(({ home }) => home)} />
        <Link className="text-link" href="/evidence">All {evidence.length} claims, and what you can’t check here <Arrow direction="right" /></Link>
      </section>

      <section id="about" className="home-section split-section" aria-labelledby="about-heading">
        <div>
          <h2 id="about-heading">About me</h2>
          <Calendar />
        </div>
        <div className="copy">
          <p>As a kid I used to look at a small calendar that listed different kinds of engineers. I’m now studying to be one of them, in Computer Science at {education.school} ({education.years}).</p>
          <p>I learn by building things end to end, from the first sketch through the database and deployment. I’m drawn to software that still works when something goes wrong. With AI, that often means showing where an answer came from and giving someone a clear way to check it.</p>
          <p>Away from the keyboard it’s mostly shooters, manga and web novels. My favourite is Lord of the Mysteries, which may explain the cards.</p>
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
