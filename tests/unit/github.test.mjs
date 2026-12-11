import test from "node:test";
import assert from "node:assert/strict";

import {
  countLanguages,
  getGithubData,
  resetGithubCache,
} from "../../lib/github.js";

const sampleRepos = [
  {
    name: "Handover",
    description: "Knowledge transfer",
    html_url: "https://github.com/aayush-as69/Handover",
    homepage: "https://handover-6s91.onrender.com",
    language: "Python",
    pushed_at: "2026-12-10T19:14:13Z",
    stargazers_count: 1,
    fork: false,
    topics: ["fastapi", "ai"],
  },
  {
    name: "mentiq",
    description: "Adaptive tutor",
    html_url: "https://github.com/aayush-as69/mentiq",
    homepage: "https://mentiq-seven.vercel.app",
    language: "JavaScript",
    pushed_at: "2026-11-22T02:30:14Z",
    stargazers_count: 0,
    fork: false,
    topics: ["nextjs"],
  },
  {
    name: "forked-demo",
    description: "Ignored fork",
    html_url: "https://github.com/aayush-as69/forked-demo",
    language: "Rust",
    pushed_at: "2026-11-01T00:00:00Z",
    stargazers_count: 99,
    fork: true,
  },
];

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

test("countLanguages excludes forks and computes shares accurately", () => {
  const langs = countLanguages(sampleRepos);
  assert.deepEqual(langs, [
    { name: "Python", count: 1, share: 50 },
    { name: "JavaScript", count: 1, share: 50 },
  ]);
});

test("getGithubData returns live snapshot on 200 and serves stale cache on subsequent failure", async () => {
  resetGithubCache();

  const okFetch = async (url) => {
    if (url.endsWith("/users/aayush-as69")) {
      return jsonResponse({ avatar_url: "https://avatars.githubusercontent.com/u/1", public_repos: 18, followers: 5 });
    }
    return jsonResponse(sampleRepos);
  };

  const live = await getGithubData({ fetchImpl: okFetch, token: "" });
  assert.equal(live.ok, true);
  assert.equal(live.source, "live");
  assert.equal(live.profile.publicRepos, 18);
  assert.equal(live.pinned[0].name, "Handover");
  assert.equal(live.pinned[1].name, "mentiq");

  // Rate-limited next call falls back to cached snapshot
  const rateLimitFetch = async () =>
    jsonResponse({ message: "API rate limit exceeded" }, 403, {
      "x-ratelimit-remaining": "0",
    });

  const cached = await getGithubData({ fetchImpl: rateLimitFetch, token: "" });
  assert.equal(cached.ok, true);
  assert.equal(cached.source, "cache");
  assert.equal(cached.reason, "rate_limited");
  assert.equal(cached.pinned[0].name, "Handover");
});

test("getGithubData falls back gracefully to static repo list when cache is empty and GitHub fails", async () => {
  resetGithubCache();

  const failingFetch = async () => {
    throw new Error("network down");
  };

  const fallback = await getGithubData({ fetchImpl: failingFetch, token: "" });
  assert.equal(fallback.ok, false);
  assert.equal(fallback.source, "fallback");
  assert.equal(fallback.reason, "unavailable");
  assert.ok(fallback.pinned.length >= 4);
});

test("getGithubData does not forward Authorization header when token is unset", async () => {
  resetGithubCache();
  const seenHeaders = [];

  await getGithubData({
    token: "",
    fetchImpl: async (_url, opts) => {
      seenHeaders.push(opts.headers);
      return jsonResponse({ message: "down" }, 503);
    },
  });

  for (const h of seenHeaders) {
    assert.equal("Authorization" in h, false);
  }
});
