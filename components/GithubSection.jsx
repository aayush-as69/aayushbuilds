import Image from "next/image";
import { ArrowUpRight, Database, ExternalLink, Star } from "lucide-react";
import { GithubIcon } from "./icons";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { profile } from "@/data/site";
import { getGithubData } from "@/lib/github";

function relativeDays(iso) {
  if (!iso) return null;
  const parsed = new Date(iso).getTime();
  if (Number.isNaN(parsed)) return null;
  const days = Math.max(0, Math.round((Date.now() - parsed) / 86400000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.round(days / 30);
  return `${months}mo ago`;
}

export default async function GithubSection() {
  const data = await getGithubData();
  const { ok, source, reason, profile: ghProfile, pinned, languages } = data;

  const statusCopy =
    source === "live"
      ? "Synced via GitHub API (1h cache)"
      : source === "cache"
        ? "Serving cached GitHub snapshot"
        : reason === "rate_limited"
          ? "GitHub API rate limit reached — showing curated repository snapshot"
          : "GitHub API unreachable — showing curated repository snapshot";

  return (
    <section id="github" className="section-pad border-t border-line-soft">
      <div className="container-x">
        <SectionHeader
          index="06"
          eyebrow="GitHub"
          title="Open-source repositories & activity."
          description="Live repository metadata cached server-side with automatic fallback when GitHub is unavailable or rate-limited."
        />

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Profile & language distribution */}
          <Reveal>
            <div className="panel flex h-full flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {ok && ghProfile?.avatarUrl ? (
                      <Image
                        src={ghProfile.avatarUrl}
                        alt="Aayush Singh's GitHub avatar"
                        width={52}
                        height={52}
                        className="h-13 w-13 rounded-lg border border-line"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-13 w-13 items-center justify-center rounded-lg border border-line bg-surface2 font-mono text-base text-accent"
                      >
                        A/&gt;
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-ink">
                        {profile.name}
                      </h3>
                      <p className="font-mono text-xs text-mute">
                        @{profile.githubHandle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                      source === "live"
                        ? "border-accent-border bg-accent-dim text-accent"
                        : "border-line bg-surface2 text-mute"
                    }`}
                  >
                    {source === "live"
                      ? "Live"
                      : source === "cache"
                        ? "Cached"
                        : "Fallback"}
                  </span>
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-3">
                  <div className="panel-inset p-3.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                      Public repos
                    </dt>
                    <dd className="mt-1 font-mono text-2xl font-semibold text-ink">
                      {ok && ghProfile ? ghProfile.publicRepos : "18"}
                    </dd>
                  </div>
                  <div className="panel-inset p-3.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                      Data status
                    </dt>
                    <dd className="mt-1.5 font-mono text-xs text-accent-soft">
                      {source === "live"
                        ? "Server cached"
                        : source === "cache"
                          ? "Stale cache"
                          : "Static fallback"}
                    </dd>
                  </div>
                </dl>

                {/* Primary language distribution across public repos */}
                <div className="mt-6">
                  <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                    Primary repository languages
                  </h4>
                  {ok && languages.length > 0 ? (
                    <ul className="mt-3 space-y-2.5">
                      {languages.map((lang) => (
                        <li key={lang.name} className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span className="text-ink">{lang.name}</span>
                            <span className="text-mute">
                              {lang.count}{" "}
                              {lang.count === 1 ? "repo" : "repos"} (
                              {lang.share}%)
                            </span>
                          </div>
                          <div
                            aria-hidden="true"
                            className="h-1.5 w-full overflow-hidden rounded-full bg-surface2"
                          >
                            <div
                              className="h-full rounded-full bg-accent"
                              style={{ width: `${Math.max(8, lang.share)}%` }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 font-mono text-xs text-mute">
                      Python · JavaScript · HTML · TypeScript
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-line-soft pt-5">
                <p className="flex items-center gap-2 font-mono text-[11px] text-mute">
                  <Database size={12} aria-hidden="true" className="shrink-0" />
                  <span>{statusCopy}</span>
                </p>

                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-4 w-full"
                >
                  <GithubIcon size={16} aria-hidden="true" />
                  Open GitHub profile
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Pinned / related repositories */}
          <Reveal delay={0.06}>
            <div className="panel h-full p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-accent-soft">
                  {ok ? "Pinned & flagship repositories" : "Curated repositories"}
                </h3>
                <span className="font-mono text-[11px] text-mute">
                  {pinned.length} shown
                </span>
              </div>

              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {pinned.map((repo) => {
                  const pushedLabel = relativeDays(repo.pushedAt);
                  return (
                    <li key={repo.name} className="flex">
                      <div className="panel-inset flex w-full flex-col justify-between p-4 transition-colors hover:border-accent-border">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={repo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate font-mono text-sm font-medium text-ink transition-colors hover:text-accent"
                            >
                              {repo.name}
                            </a>
                            {repo.stars > 0 ? (
                              <span
                                className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-accent-soft"
                                aria-label={`${repo.stars} stars`}
                              >
                                <Star size={11} aria-hidden="true" />
                                {repo.stars}
                              </span>
                            ) : null}
                          </div>

                          {repo.description ? (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-mute">
                              {repo.description}
                            </p>
                          ) : null}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-2.5 font-mono text-[10px] text-mute">
                          <span className="inline-flex items-center gap-1.5">
                            {repo.language ? (
                              <>
                                <span
                                  className="dot bg-accent"
                                  aria-hidden="true"
                                />
                                <span>{repo.language}</span>
                              </>
                            ) : null}
                            {pushedLabel && repo.pushedAt ? (
                              <>
                                {repo.language ? (
                                  <span aria-hidden="true">·</span>
                                ) : null}
                                <time dateTime={repo.pushedAt}>
                                  {pushedLabel}
                                </time>
                              </>
                            ) : null}
                          </span>

                          <div className="flex items-center gap-2">
                            {repo.homepage ? (
                              <a
                                href={repo.homepage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-accent-soft hover:text-accent"
                              >
                                Live
                                <span className="sr-only">
                                  {" "}
                                  demo for {repo.name}
                                </span>
                                <ExternalLink size={10} aria-hidden="true" />
                              </a>
                            ) : null}
                            <a
                              href={repo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 hover:text-accent"
                            >
                              Repo
                              <span className="sr-only">
                                {" "}
                                for {repo.name} on GitHub
                              </span>
                              <ArrowUpRight size={10} aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
