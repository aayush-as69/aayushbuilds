import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import PrintResumeButton from "@/components/PrintResumeButton";
import {
  education,
  interests,
  profile,
  resumeData,
  spokenLanguages,
} from "@/data/site";

export const metadata = {
  title: "Résumé — Aayush Singh",
  description:
    "Single-page engineering résumé of Aayush Singh — Computer Science Engineering student building evidence-backed AI tools and full-stack software.",
  alternates: {
    canonical: "/resume",
  },
};

export default function ResumePage() {
  return (
    <>
      <SubpageHeader />
      <main id="main" className="resume-page-main pt-16">
        <div className="container-x resume-page-wrap py-10 sm:py-14">
          <div className="no-print mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs text-mute transition-colors hover:text-accent"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to portfolio
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <PrintResumeButton />
              <a
                href={profile.resumePdf}
                download="Aayush-Singh-Resume.pdf"
                className="btn-sm-accent"
              >
                <Download size={13} aria-hidden="true" />
                Download PDF
              </a>
            </div>
          </div>

          <article className="panel resume-sheet mx-auto max-w-4xl overflow-hidden print:rounded-none">
            {/* Full-width top header banner */}
            <header className="resume-banner border-b-2 border-accent-border bg-surface2 px-6 py-6 text-center sm:px-10 sm:py-7">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl print:text-[26pt] print:leading-tight">
                {profile.name}
              </h1>
              <p className="resume-banner-sub mt-1.5 font-sans text-sm text-accent-soft sm:text-base print:text-[10.5pt]">
                {profile.role} · {profile.subtitle}
              </p>
            </header>

            {/* Two-column body: sidebar on left, core narrative & experience on right */}
            <div className="resume-grid grid md:grid-cols-[260px_1fr]">
              {/* Left Sidebar */}
              <aside
                aria-label="Contact, skills, languages, and interests"
                className="resume-sidebar space-y-5 border-b border-line-soft bg-surface2/70 px-5 py-6 md:border-b-0 md:border-r print:space-y-3.5"
              >
                {/* Contact */}
                <section aria-labelledby="resume-contact">
                  <h2
                    id="resume-contact"
                    className="resume-section-title border-b border-line pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent print:text-[8.5pt]"
                  >
                    Contact
                  </h2>
                  <dl className="mt-2.5 space-y-2 text-xs print:mt-2 print:space-y-1 print:text-[8.5pt]">
                    <div>
                      <dt className="resume-muted font-semibold text-ink">
                        Email
                      </dt>
                      <dd>
                        <a
                          href={`mailto:${profile.email}`}
                          className="resume-link inline-flex min-h-[24px] items-center break-all text-mute transition-colors hover:text-accent print:leading-snug"
                        >
                          {profile.email}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="resume-muted font-semibold text-ink">
                        Phone
                      </dt>
                      <dd>
                        <a
                          href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                          className="resume-link inline-flex min-h-[24px] items-center text-mute transition-colors hover:text-accent print:leading-snug"
                        >
                          {profile.phone}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="resume-muted font-semibold text-ink">
                        Location
                      </dt>
                      <dd className="resume-muted mt-0.5 text-mute print:leading-snug">
                        {profile.shortLocation}
                      </dd>
                    </div>
                    <div>
                      <dt className="resume-muted font-semibold text-ink">
                        Portfolio
                      </dt>
                      <dd>
                        <Link
                          href="/"
                          className="resume-link inline-flex min-h-[24px] items-center text-mute transition-colors hover:text-accent print:leading-snug"
                        >
                          {profile.portfolioDisplay}
                        </Link>
                      </dd>
                    </div>
                    <div>
                      <dt className="resume-muted font-semibold text-ink">
                        GitHub
                      </dt>
                      <dd>
                        <a
                          href={profile.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="resume-link inline-flex min-h-[24px] items-center text-mute transition-colors hover:text-accent print:leading-snug"
                        >
                          {profile.githubHandle}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="resume-muted font-semibold text-ink">
                        LinkedIn
                      </dt>
                      <dd>
                        <a
                          href={profile.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="resume-link inline-flex min-h-[24px] items-center text-mute transition-colors hover:text-accent print:leading-snug"
                        >
                          linkedin.com/in/{profile.linkedinHandle}
                        </a>
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Skills */}
                <section aria-labelledby="resume-skills">
                  <h2
                    id="resume-skills"
                    className="resume-section-title border-b border-line pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent print:text-[8.5pt]"
                  >
                    Skills
                  </h2>
                  <div className="mt-2.5 space-y-2.5 print:mt-2 print:space-y-1.5">
                    {resumeData.skillCategories.map((cat) => (
                      <div key={cat.name}>
                        <h3 className="resume-muted text-[11px] font-semibold text-ink print:text-[8.2pt]">
                          {cat.name}
                        </h3>
                        <ul className="mt-1 flex flex-wrap gap-1 print:mt-0.5 print:gap-1">
                          {cat.items.map((skill) => (
                            <li
                              key={skill}
                              className="resume-pill rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10.5px] text-ink print:px-1.5 print:py-[1px] print:text-[7.5pt]"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Languages */}
                <section aria-labelledby="resume-languages">
                  <h2
                    id="resume-languages"
                    className="resume-section-title border-b border-line pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent print:text-[8.5pt]"
                  >
                    Languages
                  </h2>
                  <ul className="mt-2 space-y-1 text-xs text-mute print:mt-1.5 print:space-y-0.5 print:text-[8.3pt]">
                    {spokenLanguages.map((lang) => (
                      <li key={lang} className="resume-muted flex items-center gap-2">
                        <span className="dot bg-accent" aria-hidden="true" />
                        <span>{lang}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Interests */}
                <section aria-labelledby="resume-interests">
                  <h2
                    id="resume-interests"
                    className="resume-section-title border-b border-line pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent print:text-[8.5pt]"
                  >
                    Interests
                  </h2>
                  <ul className="mt-2 space-y-1.5 text-xs leading-snug text-mute print:mt-1.5 print:space-y-1 print:text-[8pt]">
                    {interests.map((interest) => (
                      <li
                        key={interest}
                        className="resume-muted flex items-start gap-2"
                      >
                        <span
                          className="dot mt-[5px] bg-accent print:mt-[4px]"
                          aria-hidden="true"
                        />
                        <span>{interest}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </aside>

              {/* Right Main Column */}
              <div className="resume-main space-y-6 px-6 py-6 sm:px-8 print:space-y-3.5">
                {/* Career Objective */}
                <section aria-labelledby="resume-objective">
                  <h2
                    id="resume-objective"
                    className="resume-section-title border-b border-line pb-1 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent print:text-[9pt]"
                  >
                    Career Objective
                  </h2>
                  <p className="resume-muted mt-2.5 text-sm leading-relaxed text-mute print:mt-1.5 print:text-[9pt] print:leading-[1.42]">
                    {resumeData.objective}
                  </p>
                </section>

                {/* Projects */}
                <section aria-labelledby="resume-projects">
                  <h2
                    id="resume-projects"
                    className="resume-section-title border-b border-line pb-1 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent print:text-[9pt]"
                  >
                    Projects
                  </h2>
                  <div className="mt-3 space-y-3.5 print:mt-2 print:space-y-2.5">
                    {resumeData.projects.map((proj) => (
                      <div key={proj.slug}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-sm font-semibold text-ink print:text-[9.5pt]">
                            <Link
                              href={`/projects/${proj.slug}`}
                              className="resume-link inline-flex min-h-[24px] items-center hover:text-accent print:min-h-0"
                            >
                              {proj.name}
                            </Link>
                          </h3>
                          <span className="resume-date font-mono text-xs text-accent-soft print:text-[8pt]">
                            {proj.period}
                          </span>
                        </div>
                        <p className="resume-muted mt-0.5 text-xs leading-relaxed text-mute sm:text-[13px] print:mt-0.5 print:text-[8.6pt] print:leading-[1.38]">
                          {proj.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Leadership */}
                <section aria-labelledby="resume-leadership">
                  <h2
                    id="resume-leadership"
                    className="resume-section-title border-b border-line pb-1 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent print:text-[9pt]"
                  >
                    Leadership
                  </h2>
                  <div className="mt-3 space-y-4 print:mt-2 print:space-y-2.5">
                    {resumeData.leadership.map((item) => (
                      <div key={item.title}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-ink print:text-[9.5pt]">
                              {item.title}
                            </h3>
                            <span className="resume-org-badge mt-1 inline-block rounded border border-accent-border bg-accent-dim px-2 py-0.5 font-mono text-[10.5px] font-medium text-accent print:mt-0.5 print:px-1.5 print:py-[1px] print:text-[7.5pt]">
                              {item.org}
                            </span>
                          </div>
                          {item.period ? (
                            <span className="resume-date font-mono text-xs text-accent-soft print:text-[8pt]">
                              {item.period}
                            </span>
                          ) : null}
                        </div>
                        <p className="resume-muted mt-1.5 text-xs leading-relaxed text-mute sm:text-[13px] print:mt-1 print:text-[8.5pt] print:leading-[1.38]">
                          {item.intro}
                        </p>
                        {item.bullets.length > 0 ? (
                          <ul className="mt-1.5 space-y-1 print:mt-1 print:space-y-0.5">
                            {item.bullets.map((b) => (
                              <li
                                key={b.name}
                                className="resume-muted flex items-start gap-2 text-xs leading-snug text-mute sm:text-[12.5px] print:text-[8.4pt] print:leading-[1.34]"
                              >
                                <span
                                  className="dot mt-[6px] bg-accent print:mt-[5px]"
                                  aria-hidden="true"
                                />
                                <span>
                                  <strong className="font-semibold text-ink print:text-[#111915]">
                                    {b.name}:
                                  </strong>{" "}
                                  {b.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Education */}
                <section aria-labelledby="resume-education">
                  <h2
                    id="resume-education"
                    className="resume-section-title border-b border-line pb-1 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent print:text-[9pt]"
                  >
                    Education
                  </h2>
                  <div className="mt-3 space-y-3 print:mt-2 print:space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink print:text-[9.5pt]">
                          {education.degree}
                        </h3>
                        <span className="resume-org-badge mt-1 inline-block rounded border border-accent-border bg-accent-dim px-2 py-0.5 font-mono text-[10.5px] font-medium text-accent print:mt-0.5 print:px-1.5 print:py-[1px] print:text-[7.5pt]">
                          {education.school}
                        </span>
                      </div>
                      <span className="resume-date font-mono text-xs text-accent-soft print:text-[8pt]">
                        {education.years}
                      </span>
                    </div>

                    {education.prior ? (
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-ink print:text-[9.5pt]">
                            {education.prior.credential}
                          </h3>
                          <span className="resume-org-badge mt-1 inline-block rounded border border-accent-border bg-accent-dim px-2 py-0.5 font-mono text-[10.5px] font-medium text-accent print:mt-0.5 print:px-1.5 print:py-[1px] print:text-[7.5pt]">
                            {education.prior.school}
                          </span>
                          <p className="resume-muted mt-1 text-xs text-mute print:mt-0.5 print:text-[8.4pt]">
                            {education.prior.score}
                          </p>
                        </div>
                        <span className="resume-date font-mono text-xs text-accent-soft print:text-[8pt]">
                          {education.prior.years}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </section>
              </div>
            </div>
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
