import Link from "next/link";
import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { credentials } from "@/data/site";

export default function Credentials() {
  return (
    <section
      id="credentials"
      className="section-pad border-t border-line-soft"
    >
      <div className="container-x">
        <SectionHeader
          index="05"
          eyebrow="Milestones & Credentials"
          title="Verified builds, hackathons, and education."
          description="Every entry below links directly to its repository, case study, or documented evaluation report."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {credentials.map((item, idx) => {
            const isEdu = item.kind === "Education";
            const isExternal = item.link?.startsWith("http");

            return (
              <Reveal key={item.title} delay={(idx % 3) * 0.04}>
                <article className="panel flex h-full flex-col justify-between p-5 transition-colors hover:border-accent-border">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent-soft">
                        {isEdu ? (
                          <GraduationCap size={13} aria-hidden="true" />
                        ) : (
                          <Award size={13} aria-hidden="true" />
                        )}
                        {item.kind}
                      </span>
                      <span className="font-mono text-[10px] text-mute">
                        {item.meta}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-semibold leading-snug text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-mute">
                      {item.issuer}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-mute">
                      {item.detail}
                    </p>
                  </div>

                  {item.link ? (
                    <div className="mt-4 border-t border-line-soft pt-3">
                      {isExternal ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-accent transition-opacity hover:opacity-80"
                        >
                          {item.linkLabel}
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          href={item.link}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-accent transition-opacity hover:opacity-80"
                        >
                          {item.linkLabel}
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  ) : null}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
