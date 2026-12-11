import { ArrowUpRight } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { experience, profile } from "@/data/site";

export default function Experience() {
  return (
    <section
      id="experience"
      className="section-pad border-t border-line-soft"
    >
      <div className="container-x">
        <SectionHeader
          index="04"
          eyebrow="Experience"
          title="Where I've been building & leading."
          description="From leading backend architecture on team hackathons to building solo projects and representing my batch at GCET."
        />

        <ol className="relative ml-2 space-y-10 border-l border-line pl-6 sm:ml-4 sm:pl-8">
          {experience.map((item, i) => (
            <li key={item.role} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-accent sm:-left-[37px]"
              />
              <Reveal delay={i * 0.05}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded border border-accent-border bg-accent-dim px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                    {item.track}
                  </span>
                  <span className="font-mono text-xs text-mute">
                    {item.period}
                  </span>
                </div>

                <h3 className="mt-2.5 text-xl font-semibold text-ink sm:text-2xl">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-accent-soft">
                  {item.org}
                </p>

                <ul className="mt-4 space-y-2.5">
                  {item.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-mute sm:text-[15px]"
                    >
                      <span
                        className="dot mt-[8px] bg-accent"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <li key={tag} className="chip">
                      {tag}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <a
            href={`${profile.github}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial font-mono text-xs text-accent-soft"
          >
            Inspect full commit history on GitHub
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
