import test from "node:test";
import assert from "node:assert/strict";

import { evidence, rawUrl, sourceUrl } from "../../data/evidence.js";
import { projects } from "../../data/projects.js";
import { questions } from "../../data/questions.js";
import { findQuote } from "../../lib/evidence.js";

test("findQuote reports the line a quote starts on, even when the source wraps", () => {
  const text = "first line\n# (a) Failed items are\nmarked unclear\n";
  assert.equal(findQuote("Failed items are marked unclear", text).line, 2);
  assert.equal(findQuote("(a) Failed", text).line, 2);
  assert.equal(findQuote("Failed items were marked", text), null);
  assert.equal(findQuote("  ", text), null);
});

test("every project has a checkable claim, pinned to one commit", () => {
  const claimed = new Set(evidence.map(({ slug }) => slug));
  for (const { slug } of projects) assert.ok(claimed.has(slug), `No evidence for ${slug}`);
  for (const item of evidence) {
    assert.match(sourceUrl(item), /^https:\/\/github\.com\/aayush-as69\/[\w-]+\/blob\/[0-9a-f]{40}\/.+#L\d+$/);
    assert.match(rawUrl(item), /^https:\/\/raw\.githubusercontent\.com\/aayush-as69\/[\w-]+\/[0-9a-f]{40}\//);
  }
});

test("each question belongs to a project with a live demo", () => {
  for (const { slug, question } of questions) {
    assert.ok(projects.find((project) => project.slug === slug)?.liveDemo, slug);
    assert.ok(question.endsWith("?"), slug);
  }
});
