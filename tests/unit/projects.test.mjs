import test from "node:test";
import assert from "node:assert/strict";

import { featured, projects } from "../../data/projects.js";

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
});

test("the homepage shows six projects, and all of them have a demo to open", () => {
  assert.equal(featured.length, 6);
  for (const { slug, liveDemo } of featured) assert.ok(liveDemo, slug);
});
