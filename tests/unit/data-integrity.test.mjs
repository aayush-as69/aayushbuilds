import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { projects, moreRepos, PROJECT_CATEGORIES } from "../../data/projects.js";
import { profile, skillGroups, experience, credentials, navLinks } from "../../data/site.js";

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

test("all flagship and listed projects have unique slugs, numbers, valid shots, and rich case studies", () => {
  const expectedSlugs = [
    "handover",
    "briefready",
    "flowforge",
    "brandguard",
    "maskchat",
    "terrasync",
    "mentiq",
  ];
  const slugs = projects.map((p) => p.slug);
  for (const s of expectedSlugs) {
    assert.ok(slugs.includes(s), `Missing flagship project slug: ${s}`);
  }

  assert.equal(new Set(slugs).size, slugs.length, "Duplicate project slugs found");
  const numbers = projects.map((p) => p.number);
  assert.equal(new Set(numbers).size, numbers.length, "Duplicate project numbers found");

  for (const p of projects) {
    assert.ok(p.name && p.tagline && p.summary && p.problem && p.solution, `Incomplete copy on ${p.slug}`);
    assert.ok(Array.isArray(p.tech) && p.tech.length >= 4, `Expected stack list on ${p.slug}`);
    assert.ok(Array.isArray(p.highlights) && p.highlights.length >= 4, `Expected highlights on ${p.slug}`);
    assert.ok(p.architecture?.pipeline?.length >= 3, `Expected architecture pipeline on ${p.slug}`);
    assert.ok(p.decisions?.length >= 2, `Expected engineering decisions on ${p.slug}`);
    assert.ok(p.challenges?.length >= 2, `Expected challenges on ${p.slug}`);
    assert.ok(p.security?.length >= 2, `Expected security notes on ${p.slug}`);
    assert.ok(p.results?.length >= 1, `Expected verified results on ${p.slug}`);
    assert.ok(p.future?.length >= 2, `Expected future improvements on ${p.slug}`);
    assert.ok(p.github.startsWith("https://github.com/aayush-as69/"), `Invalid GitHub URL on ${p.slug}`);
    if (p.liveDemo) {
      assert.ok(p.liveDemo.startsWith("https://"), `Live demo must be https on ${p.slug}`);
    }
    for (const cat of p.categories || []) {
      assert.ok(PROJECT_CATEGORIES.includes(cat), `Unknown category "${cat}" on ${p.slug}`);
    }
    if (p.shot) {
      const diskPath = path.join(ROOT, "public", p.shot.replace(/^\//, ""));
      assert.ok(fs.existsSync(diskPath), `Missing screenshot file: ${diskPath}`);
    }
  }
});

test("every skill group item references real projects and valid names", () => {
  assert.ok(skillGroups.length >= 7);
  const allProjectTech = new Set(projects.flatMap((p) => p.tech));

  for (const group of skillGroups) {
    assert.ok(group.title && group.blurb && group.items.length > 0);
    for (const item of group.items) {
      assert.ok(item.label && item.evidence);
      for (const t of item.tech || []) {
        assert.ok(
          allProjectTech.has(t),
          `Skill "${item.label}" references tech "${t}" not present in any project`
        );
      }
    }
  }
});

test("profile, navigation, experience, credentials, and secondary repos are well-formed", () => {
  assert.equal(profile.email, "aayush669.as@gmail.com");
  assert.ok(profile.github.startsWith("https://github.com/"));
  assert.ok(profile.linkedin.startsWith("https://www.linkedin.com/"));
  assert.ok(navLinks.some((l) => l.id === "projects"));
  assert.ok(experience.length >= 3);
  assert.ok(credentials.length >= 6);
  assert.ok(moreRepos.length >= 4);
  for (const r of moreRepos) {
    assert.ok(r.github.startsWith("https://github.com/"));
  }
});
