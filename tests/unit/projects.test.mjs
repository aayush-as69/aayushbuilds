import test from "node:test";
import assert from "node:assert/strict";

import { filterUrl, technologies, technologiesIn, technologyName } from "../../components/projects/technologies.js";
import { featured, moreRepos, projects } from "../../data/projects.js";

const words = (text) => text.split(/\s+/).length;
const sentences = (text) => text.match(/[.](?= |$)/g).length;

// The site should make sense to someone who doesn't write code.
const JARGON = /\b(API|LLM|SQL|RBAC|CI|SLA|RAG|JSON|JWT|CSRF|schema|idempoten\w*|deterministic|repo|pipeline|backend workers|middleware|endpoint|deployment|commit|localhost|\w+\.(py|js|md))\b/i;

test("every project is explained in a few short, plain sentences", () => {
  for (const { slug, name, tagline, about, problem, steps, learned, now } of projects) {
    assert.ok(about.startsWith(`${name} `), slug);
    assert.equal(sentences(about), 2, `${slug}: ${about}`);
    assert.ok(words(about) <= 36, `Too long, ${slug}: ${about}`);
    assert.ok(words(tagline) <= 9 && !tagline.endsWith("."), `${slug}: ${tagline}`);
    assert.equal(steps.length, 4, slug);
    for (const { title, text } of steps) {
      assert.ok(words(title) <= 2, `${slug}: ${title}`);
      assert.ok(words(text) <= 20, `Too long, ${slug}: ${text}`);
    }
    for (const text of [tagline, about, problem, ...steps.map((step) => step.text), learned, now]) {
      assert.doesNotMatch(text, JARGON, `${slug}: ${text}`);
      assert.doesNotMatch(text, /[—'"]/, `Em dash or straight quote, ${slug}: ${text}`);
      if (text !== tagline) assert.match(text, /^\p{Lu}[^]*[.]$/u, `Not a full sentence, ${slug}: ${text}`);
      assert.ok(words(text) <= 40, `Too long, ${slug}: ${text}`);
    }
  }
  for (const { name, description } of moreRepos) assert.doesNotMatch(description, JARGON, name);
});

test("the five main projects all have a demo to open", () => {
  assert.equal(featured.length, 5);
  for (const { slug, liveDemo } of featured) assert.ok(liveDemo, slug);
});

test("a note in brackets doesn't make a different technology", () => {
  assert.equal(technologyName("PostgreSQL (PGlite)"), "PostgreSQL");
  assert.equal(technologyName("LLM APIs (Gemini, OpenAI-compatible)"), "LLM APIs");
  assert.equal(technologyName("Next.js"), "Next.js");
});

test("the technology list matches the projects, most used first", () => {
  for (const { name, count } of technologies) {
    assert.equal(projects.filter((project) => technologiesIn(project).includes(name)).length, count, name);
  }
  const counts = technologies.map(({ count }) => count);
  assert.deepEqual(counts, [...counts].sort((a, b) => b - a));
  assert.equal(new Set(technologies.map(({ name }) => name)).size, technologies.length);
});

test("filter links exist only for technologies a project uses", () => {
  assert.equal(filterUrl("FastAPI"), "/projects?with=FastAPI#work");
  assert.equal(filterUrl("Tailwind CSS"), "/projects?with=Tailwind%20CSS#work");
  assert.equal(filterUrl("LLM APIs (Gemini, OpenAI-compatible)"), "/projects?with=LLM%20APIs#work");
  assert.equal(filterUrl("Cobol"), null);
});
