import { profile } from "../data/site.js";
import { moreRepos } from "../data/projects.js";

/*
 * Server-side GitHub data fetcher with caching, rate-limit awareness, and
 * deterministic static fallback. GITHUB_TOKEN is read only on the server and
 * never serialized to client bundles.
 */

const API = "https://api.github.com";
const REVALIDATE_SECONDS = 3600;
const REQUEST_TIMEOUT_MS = 5500;

export const PINNED_REPOS = [
  "Handover",
  "BriefReady",
  "FlowForge",
  "BrandGuard",
  "MaskChat-MERN",
  "mentiq",
];

let memoryCache = null;

function buildHeaders(token = process.env.GITHUB_TOKEN) {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "aayushbuilds-portfolio",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function countLanguages(repos) {
  const counts = new Map();
  let total = 0;
  for (const repo of repos) {
    if (repo.fork || !repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    total += 1;
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      share: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
}

export function pickRepo(repo) {
  return {
    name: repo.name,
    description: repo.description || null,
    url: repo.html_url,
    homepage: repo.homepage || null,
    language: repo.language || null,
    pushedAt: repo.pushed_at || null,
    stars: Number(repo.stargazers_count || 0),
    topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : [],
  };
}

export function buildFallbackData(reason = "unavailable") {
  return {
    ok: false,
    source: "fallback",
    reason,
    fetchedAt: null,
    profile: null,
    pinned: moreRepos.map((r) => ({
      name: r.name,
      description: r.description,
      url: r.github,
      homepage: r.liveDemo || null,
      language: r.tech[0] || null,
      pushedAt: null,
      stars: 0,
      topics: r.tech.slice(1, 4),
    })),
    languages: [],
  };
}

export function resetGithubCache() {
  memoryCache = null;
}

export async function getGithubData({
  fetchImpl = fetch,
  handle = profile.githubHandle,
  token = process.env.GITHUB_TOKEN,
} = {}) {
  const headers = buildHeaders(token);

  try {
    const [userRes, reposRes] = await Promise.all([
      fetchImpl(`${API}/users/${handle}`, {
        headers,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        next: { revalidate: REVALIDATE_SECONDS },
      }),
      fetchImpl(
        `${API}/users/${handle}/repos?per_page=100&sort=pushed`,
        {
          headers,
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          next: { revalidate: REVALIDATE_SECONDS },
        }
      ),
    ]);

    const rateRemaining =
      reposRes.headers?.get?.("x-ratelimit-remaining") ??
      userRes.headers?.get?.("x-ratelimit-remaining");

    if (
      userRes.status === 403 ||
      userRes.status === 429 ||
      reposRes.status === 403 ||
      reposRes.status === 429 ||
      rateRemaining === "0"
    ) {
      throw new Error("rate_limited");
    }

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`http_${userRes.status}_${reposRes.status}`);
    }

    const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);
    if (!Array.isArray(repos)) {
      throw new Error("invalid_payload");
    }

    const ownRepos = repos.filter((r) => !r.fork);
    const byName = new Map(
      ownRepos.map((repo) => [repo.name.toLowerCase(), repo])
    );

    const pinned = PINNED_REPOS.map((name) =>
      byName.get(name.toLowerCase())
    ).filter(Boolean);

    const snapshot = {
      ok: true,
      source: "live",
      reason: null,
      fetchedAt: new Date().toISOString(),
      profile: {
        avatarUrl: user.avatar_url || null,
        publicRepos: Number(user.public_repos ?? ownRepos.length),
        followers: Number(user.followers ?? 0),
      },
      pinned: (pinned.length > 0 ? pinned : ownRepos.slice(0, 6)).map(
        pickRepo
      ),
      languages: countLanguages(ownRepos).slice(0, 5),
    };

    memoryCache = snapshot;
    return snapshot;
  } catch (err) {
    const reason =
      err?.message === "rate_limited"
        ? "rate_limited"
        : err?.name === "TimeoutError" || err?.name === "AbortError"
          ? "timeout"
          : "unavailable";

    if (memoryCache) {
      return {
        ...memoryCache,
        source: "cache",
        reason,
      };
    }

    return buildFallbackData(reason);
  }
}
