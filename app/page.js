import Link from "next/link";
import Arrow from "@/components/Arrow";
import Collection from "@/components/Collection";
import { LookScene } from "@/components/Look";
import { Snowfall } from "@/components/SeasonalArt";
import { WinterSky } from "@/components/Winter";
import CopyEmail from "@/components/CopyEmail";
import Seal from "@/components/Seal";
import WorkGrid from "@/components/WorkGrid";
import { featured, projects } from "@/data/projects";
import { education, profile, resumeData, siteUrl } from "@/data/site";
import styles from "./page.module.css";
import "./winter.css";
import "./looks/new-year.css";
import "./looks/republic-day.css";
import "./looks/eid.css";
import "./looks/holi.css";
import "./looks/monsoon.css";
import "./looks/independence-day.css";
import "./looks/engineers-day.css";
import "./looks/diwali.css";

export const metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  sameAs: [profile.github, profile.linkedin],
  jobTitle: profile.role,
  affiliation: { "@type": "CollegeOrUniversity", name: education.school },
  award: resumeData.achievements.map(({ title, detail }) => `${title}, ${detail}`),
};

const cards = projects.map(({ slug, name, tagline }) => ({ slug, name, tagline }));
const ranked = projects.find(({ result }) => result);

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <section className={`band ${styles.intro}`} aria-labelledby="intro-heading">
        <Snowfall />
        <WinterSky />
        <LookScene />
        <div className={`shell ${styles.inner}`}>
          <div className={styles.words}>
            <h1 id="intro-heading"><span>Hi, I’m Aayush.</span> <span>I build software for things that get lost between people.</span></h1>
            <p>I’m a Computer Science student in Greater Noida, India, and I’m looking for a software engineering internship.</p>
            <div className="actions">
              <Link className="button" href="#work">See my work <Arrow direction="down" /></Link>
              <Link className="text-link" href="#contact">Contact me</Link>
            </div>
          </div>
          <Collection cards={cards} signature={profile.name} />
          <div className={styles.result} data-medal>
            <Seal number={ranked.result.rank} />
            <p><strong><a href={ranked.result.proof}>{ranked.result.title}</a></strong> at a national hackathon with 6,100+ participants, for <Link href={`/projects/${ranked.slug}`}>{ranked.name}</Link>, which I built on my own.</p>
          </div>
        </div>
      </section>

      <div className="shell">
        <section id="work" tabIndex={-1} className={`section ${styles.work}`} aria-labelledby="work-heading">
          <h2 id="work-heading">Work</h2>
          <div className={styles.grid}><WorkGrid projects={featured} seasonal /></div>
          <Link className="text-link" href="/projects">See all {projects.length} projects <Arrow direction="right" /></Link>
        </section>

        <section id="about" tabIndex={-1} className="section split" aria-labelledby="about-heading">
          <h2 id="about-heading">About</h2>
          <div className="copy">
            <p>I’m a B.Tech Computer Science student at {education.school} in Greater Noida, India. I build full-stack web apps and AI tools, and I’m looking for a software engineering internship.</p>
            <p>Most of my projects are about things that get lost between people: spare food that never reaches a shelter, the reasons behind a decision when someone leaves, or what a client really meant.</p>
            <p>Many of them began at hackathons. Some I built on my own, from the first sketch to deployment, and in others I led the team or its backend work. FlowForge ranked 45th of 179 shortlisted teams at Homingo, and BriefReady reached the final round of CodeAstra.</p>
            <p>The card table at the top of this page is a small machine too, and you can <Link href="/machinery">take it apart</Link>.</p>
            <dl className={styles.skills}>
              {resumeData.skillCategories.map(({ name, items }) => (
                <div key={name}><dt>{name}</dt><dd>{items.join(", ")}</dd></div>
              ))}
            </dl>
            <div className={`actions ${styles.links}`}>
              <a className="button" href={profile.resumePdf} download>Download my résumé <Arrow direction="down" /></a>
              <a className="text-link" href={profile.linkedin}>LinkedIn</a>
              <a className="text-link" href={profile.github}>GitHub</a>
            </div>
          </div>
        </section>

        <section id="contact" tabIndex={-1} className="section split" aria-labelledby="contact-heading">
          <h2 id="contact-heading">Contact</h2>
          <div className="copy">
            <p>Email me about an internship, a project or a hackathon.</p>
            <div className={`actions ${styles.email}`}>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <CopyEmail email={profile.email} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
