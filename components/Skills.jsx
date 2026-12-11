import Link from "next/link";
import {
  Brain,
  Code2,
  Database,
  Server,
  ShieldCheck,
  AppWindow,
  Wrench,
} from "lucide-react";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { skillGroups } from "@/data/site";
import { projects } from "@/data/projects";

const icons = {
  code: Code2,
  window: AppWindow,
  server: Server,
  database: Database,
  brain: Brain,
  wrench: Wrench,
  shield: ShieldCheck,
};

function projectsUsing(item) {
  const targets = item.tech || [];
  if (targets.length === 0) return [];
  return projects.filter((project) =>
    targets.some((name) => project.tech.includes(name))
  );
}

export default function Skills() {
  return (
    <section id="skills" className="section-pad border-t border-line-soft">
      <div className="container-x">
        <SectionHeader
          index="03"
          eyebrow="Technical Stack"
          title="Tools I build with."
          description="The stack I reach for day to day — every technology below links directly to the projects where I've put it to work."
        />

        <div className="grid gap-5 md:grid-cols-2">
          {skillGroups.map((group, idx) => {
            const Icon = icons[group.icon] || Code2;
            const spanFull = idx === skillGroups.length - 1 && skillGroups.length % 2 === 1;

            return (
              <Reveal
                key={group.title}
                delay={(idx % 2) * 0.04}
                className={spanFull ? "md:col-span-2" : undefined}
              >
                <article className="panel flex h-full flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3 border-b border-line-soft pb-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface2 text-accent">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-ink">
                          {group.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-mute">
                          {group.blurb}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                      {group.items.length} areas
                    </span>
                  </div>

                  <ul
                    className={`mt-4 grid gap-4 ${
                      spanFull ? "sm:grid-cols-2" : ""
                    }`}
                  >
                    {group.items.map((item) => {
                      const linkedProjects = projectsUsing(item);

                      return (
                        <li
                          key={item.label}
                          className="panel-inset flex flex-col justify-between gap-2.5 p-3.5"
                        >
                          <div>
                            <h4 className="font-mono text-xs font-semibold text-ink">
                              {item.label}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-mute">
                              {item.evidence}
                            </p>
                          </div>

                          {linkedProjects.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              <span className="font-mono text-[10px] text-mute">
                                Used in:
                              </span>
                              {linkedProjects.slice(0, 4).map((proj) => (
                                <Link
                                  key={proj.slug}
                                  href={`/projects/${proj.slug}`}
                                  className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-accent-soft transition-colors hover:border-accent-border hover:text-accent"
                                >
                                  {proj.name}
                                </Link>
                              ))}
                              {linkedProjects.length > 4 ? (
                                <span className="font-mono text-[10px] text-mute">
                                  +{linkedProjects.length - 4} more
                                </span>
                              ) : null}
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
