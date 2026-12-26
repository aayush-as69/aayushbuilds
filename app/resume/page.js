import Arrow from "@/components/Arrow";
import Link from "next/link";
import PrintResumeButton from "@/components/PrintResumeButton";
import Seal from "@/components/Seal";
import Timeline from "@/components/Timeline";
import { projects } from "@/data/projects";
import { education, interests, profile, resumeData, spokenLanguages, year } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Résumé",
  description: "Projects, skills, education and experience of Aayush Singh, a Computer Science student looking for a software engineering internship.",
  path: "/resume",
});

const tagline = (slug) => projects.find((project) => project.slug === slug).tagline;
const bare = (address) => address.replace(/^https:\/\/(www\.)?/, "");

export default function ResumePage() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="shell">
      <header className="page-intro no-print resume-intro">
        <h1>Résumé</h1>
        <div className="actions">
          <a className="button" href={profile.resumePdf} download>Download PDF <Arrow direction="down" /></a>
          <PrintResumeButton />
        </div>
      </header>

      <article className="resume-sheet" aria-label="Aayush Singh’s résumé">
        <header className="resume-banner">
          <img src="/resume/table.jpg" alt="" width="1100" height="430" />
          <div>
            <h2>{profile.name}</h2>
            <p>{profile.role} · Software Developer</p>
            <ul className="resume-contact">
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li>{profile.shortLocation}</li>
              <li><Link href="/">{profile.portfolioDisplay}</Link></li>
              <li><a href={profile.github}>{bare(profile.github)}</a></li>
              <li><a href={profile.linkedin}>{bare(profile.linkedin)}</a></li>
            </ul>
          </div>
        </header>
        <div className="resume-grid">
          <div className="resume-main">
            <section aria-labelledby="resume-summary">
              <h3 id="resume-summary">Summary</h3>
              <p>{resumeData.objective}</p>
            </section>
            <section aria-labelledby="resume-projects">
              <h3 id="resume-projects">Projects</h3>
              {resumeData.projects.map((project) => (
                <div key={project.slug} className="resume-item resume-project">
                  <img src={`/resume/${project.slug}.jpg`} alt="" width="180" height="180" />
                  <div>
                    <div className="resume-title">
                      <h4><Link href={`/projects/${project.slug}`}>{project.name}</Link></h4>
                      <p className="resume-period">{project.period}</p>
                    </div>
                    {/* A phone gets one line, because the project's own page is a tap away. The PDF has the whole text. */}
                    <p className="resume-long">{project.summary}</p>
                    <p className="resume-short">{tagline(project.slug)}</p>
                    <ul className="resume-proof">{project.proof.map((fact) => <li key={fact}>{fact}</li>)}</ul>
                  </div>
                </div>
              ))}
            </section>
            <section aria-labelledby="resume-leadership">
              <h3 id="resume-leadership">Leadership</h3>
              {resumeData.leadership.map((item) => (
                <div key={item.title} className="resume-item">
                  <div className="resume-title">
                    <h4>{item.title} · {item.org}</h4>
                    <p className="resume-period">{item.period}</p>
                  </div>
                  <p>{item.intro}</p>
                  {item.bullets.length > 0 && (
                    <ul className="article-list">{item.bullets.map(({ name, text }) => <li key={name}><strong>{name}.</strong> {text}</li>)}</ul>
                  )}
                </div>
              ))}
            </section>
          </div>
          <div className="resume-side">
            <section aria-labelledby="resume-education">
              <h3 id="resume-education">Education</h3>
              <div className="resume-item">
                <h4>{education.degree}</h4>
                <p>{education.school}</p>
                <p className="resume-period">{education.years}</p>
              </div>
              <div className="resume-item">
                <h4>{education.prior.credential}</h4>
                <p>{education.prior.school}</p>
                <p className="resume-period">{education.prior.years} · {education.prior.score}</p>
              </div>
            </section>
            <section aria-labelledby="resume-achievements">
              <h3 id="resume-achievements">Achievements</h3>
              {resumeData.achievements.map(({ title, detail, link, rank }) => (
                <div key={title} className="resume-item">
                  <div className="resume-award"><Seal number={rank} /><h4><a href={link}>{title}</a></h4></div>
                  <p>{detail}</p>
                </div>
              ))}
            </section>
            <section aria-labelledby="resume-skills">
              <h3 id="resume-skills">Skills</h3>
              <dl>
                {resumeData.skillCategories.map(({ name, items }) => (
                  <div key={name} className="resume-item"><dt>{name}</dt><dd>{items.join(", ")}</dd></div>
                ))}
              </dl>
            </section>
            <section aria-labelledby="resume-languages">
              <h3 id="resume-languages">Languages</h3>
              <p>{spokenLanguages.join(", ")}</p>
            </section>
            <section aria-labelledby="resume-interests">
              <h3 id="resume-interests">Interests</h3>
              <p>{interests.join(" · ")}</p>
            </section>
          </div>
        </div>
      </article>

      <section id="year" className="split section no-print" aria-labelledby="year-heading">
        <h2 id="year-heading">2026, month by month</h2>
        <Timeline items={year} />
      </section>
      </div>
    </main>
  );
}
