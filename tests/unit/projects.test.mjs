import test from "node:test";
import assert from "node:assert/strict";

import { filterUrl, technologies, technologiesIn, technologyName } from "../../components/projects/technologies.js";
import { projects } from "../../data/projects.js";

test("every project has a short version of three plain sentences", () => {
  for (const { slug, short } of projects) {
    assert.deepEqual(Object.keys(short), ["problem", "built", "result"], slug);
    for (const [part, sentence] of Object.entries(short)) {
      const label = `${slug} ${part}: ${sentence}`;
      assert.ok(sentence.split(/\s+/).length <= 28, `Too long, ${label}`);
      assert.match(sentence, /^\p{Lu}[^]*[^.]\.$/u, `Not a full sentence, ${label}`);
      assert.doesNotMatch(sentence, /[.!?] \p{Lu}/u, `More than one sentence, ${label}`);
      assert.doesNotMatch(sentence, /[—'"]/, `Em dash or straight quote, ${label}`);
    }
  }
});

test("stack entries lose their version or note, and different spellings become one technology", () => {
  const cases = {
    "Next.js 16": "Next.js", "Next.js 15": "Next.js", "Next.js": "Next.js", "React 19": "React",
    "JavaScript (JSX-only)": "JavaScript", "JavaScript (no framework)": "JavaScript",
    "PGlite (PostgreSQL)": "PostgreSQL", "GitHub REST API": "GitHub API", "Amazon S3": "Amazon S3", "node:test": "node:test",
  };
  for (const [entry, name] of Object.entries(cases)) assert.equal(technologyName(entry), name);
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
  assert.equal(filterUrl("Cobol"), null);
});
