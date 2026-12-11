import Link from "next/link";
import { ArrowUpRight, Compass, FileText, GraduationCap } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { about, education, interests, quickFacts } from "@/data/site";

export default function About() {
  return (
    <section id="about" className="section-pad border-t border-line-soft">
      <div className="container-x">
        <SectionHeader index="02" eyebrow="About" title={about.title} />

        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <Reveal>
            <div className="space-y-5">
              {about.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="text-base leading-relaxed text-mute sm:text-[17px]"
                >
                  {p}
                </p>
              ))}

              <div className="mt-6 space-y-3 border-t border-line-soft pt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-soft">
                  How I build
                </h3>
                <ul className="space-y-3">
                  {about.principles.map((item) => (
                    <li
                      key={item.label}
                      className="panel-inset px-4 py-3 text-sm"
                    >
                      <span className="font-medium text-ink">{item.label}</span>
                      <span className="mt-1 block leading-relaxed text-mute">
                        {item.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <p className="font-mono text-xs leading-relaxed text-mute">
                  {about.beyondCode}
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Interests">
                  {interests.map((interest) => (
                    <li key={interest} className="chip">
                      {interest}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4">
            <Reveal delay={0.05}>
              <div className="panel p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface2 text-accent">
                    <GraduationCap size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-soft">
                      Education
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold leading-snug text-ink">
                      {education.degree}
                    </h3>
                    <p className="mt-1 text-sm text-mute">{education.school}</p>
                    <p className="mt-1.5 text-xs text-mute">
                      {education.leadership}
                    </p>
                    <p className="mt-2 font-mono text-xs text-accent-soft">
                      {education.years} · {education.location}
                    </p>

                    {education.prior ? (
                      <div className="mt-4 border-t border-line-soft pt-3">
                        <p className="text-sm font-medium text-ink">
                          {education.prior.credential}
                        </p>
                        <p className="mt-0.5 text-xs text-mute">
                          {education.prior.school} · {education.prior.years} ·{" "}
                          <span className="text-accent-soft">
                            {education.prior.score}
                          </span>
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="panel p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface2 text-accent">
                    <Compass size={18} aria-hidden="true" />
                  </span>
                  <dl className="min-w-0 flex-1 space-y-3">
                    {quickFacts.map((f) => (
                      <div key={f.label}>
                        <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                          {f.label}
                        </dt>
                        <dd className="mt-0.5 text-sm text-ink">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="panel flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-soft">
                    Curriculum Vitae
                  </p>
                  <p className="mt-1 text-sm text-mute">
                    One-page technical summary and verified project inventory.
                  </p>
                </div>
                <Link href="/resume" className="btn-sm-accent">
                  <FileText size={13} aria-hidden="true" />
                  Open résumé
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
