import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { projects, moreRepos } from "../../data/projects.js";
import { profile, experience, entries, resumeData } from "../../data/site.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

test("enforces JavaScript/JSX-only codebase (no .ts or .tsx files)", () => {
  const files = walk(ROOT);
  const tsFiles = files.filter((f) => /\.(ts|tsx|mts|cts)$/i.test(f));
  assert.deepEqual(tsFiles, [], `Unexpected TypeScript files: ${tsFiles.join(", ")}`);
});

test("every project has its own page, links and screenshot", () => {
  const slugs = projects.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, "Duplicate project slugs found");
  for (const p of projects) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert.ok(p.name && p.context, p.slug);
    assert.ok(p.tech.length >= 4, `Expected what ${p.slug} is made with`);
    assert.ok(p.github.startsWith("https://github.com/aayush-as69/"), `Invalid GitHub URL on ${p.slug}`);
    if (p.liveDemo) assert.ok(p.liveDemo.startsWith("https://"), `Live demo must be https on ${p.slug}`);
    assert.ok(p.shotWidth && p.shotHeight, `No screenshot size on ${p.slug}`);
    assert.ok(fs.existsSync(path.join(ROOT, "public", p.shot)), `Missing screenshot: ${p.shot}`);
  }
});

test("every project has its own card artwork", () => {
  const artwork = projects.map(({ slug }) => {
    const file = path.join(ROOT, "public/cards", `${slug}.webp`);
    assert.ok(fs.existsSync(file), `No card artwork for ${slug}`);
    return fs.readFileSync(file).toString("base64");
  });
  assert.equal(new Set(artwork).size, projects.length, "Two projects share the same artwork");
});

test("résumé project links lead to a project page", () => {
  const slugs = new Set(projects.map(({ slug }) => slug));
  for (const { slug } of resumeData.projects) {
    assert.ok(slugs.has(slug), `Missing résumé project: ${slug}`);
  }
});

test("profile, experience, entries, and secondary repos are well-formed", () => {
  assert.equal(profile.email, "aayush669.as@gmail.com");
  assert.ok(profile.github.startsWith("https://github.com/"));
  assert.ok(profile.linkedin.startsWith("https://www.linkedin.com/"));
  assert.ok(experience.length >= 3);
  assert.ok(entries.length >= 6);
  for (const { event, project, note, link } of entries) {
    assert.ok(event && project && note, `Incomplete entry for ${project}`);
    const slug = link.match(/^\/projects\/([\w-]+)$/)?.[1];
    assert.ok(slug ? projects.some((item) => item.slug === slug) : link.startsWith("https://github.com/"), `Broken link: ${link}`);
  }
  assert.ok(moreRepos.length >= 4);
  for (const r of moreRepos) {
    assert.ok(r.github.startsWith("https://github.com/"));
  }
});
