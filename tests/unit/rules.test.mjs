import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { decide } from "../../lib/rules/flowforge.js";
import { planRescue } from "../../lib/rules/annsetu.js";
import { checkClaim } from "../../lib/rules/handover.js";
import { readBrief } from "../../lib/rules/briefready.js";
import { checkContrast, reviewCopy } from "../../lib/rules/brandguard.js";

// Expected answers come from running the original engines, so a port that drifts fails here.
const fixture = process.env.RULE_FIXTURE || new URL("../fixtures/rule-parity.json", import.meta.url);
const original = JSON.parse(fs.readFileSync(fixture, "utf8"));

test("FlowForge port decides like the original engine", () => {
  for (const { input, level, role, trace } of original.flowforge) {
    const result = decide(input);
    assert.deepEqual([result.level, result.role], [level, role], JSON.stringify(input));
    assert.deepEqual(result.trace.map((step) => [step.rule, step.matched, step.detail, step.level]), trace);
  }
});

test("AnnSetu port ranks, splits and excludes like the original engine", () => {
  for (const { donation, ranked, plan, unallocated, excluded } of original.annsetu.cases) {
    const result = planRescue(donation, original.annsetu.orgs);
    const label = JSON.stringify(donation);
    assert.deepEqual(result.ranked.map(({ id, score }) => [id, score]), ranked, label);
    assert.deepEqual(result.plan.map(({ id, meals }) => [id, meals]), plan, label);
    assert.equal(result.unallocated, unallocated, label);
    assert.deepEqual(result.excluded.map(({ id, reasons }) => [id, reasons]), excluded, label);
  }
});

test("Handover port labels claims like the original verifier", () => {
  for (const { claim, quote, label, note } of original.handover.cases) {
    assert.deepEqual(checkClaim({ claim, quote, source: original.handover.source }), { label, note }, `${claim} | ${quote}`);
  }
});

test("BriefReady port finds the same vague phrases, and only quotes the original also confirms", () => {
  for (const { text, unclear, confirmed, missing } of original.briefready) {
    const { items, missing: gaps } = readBrief(text);
    const quotes = (label) => items.filter((item) => item.label === label);
    assert.deepEqual(quotes("unclear").map(({ quote, start, end, question }) => [quote, start, end, question]), unclear, text);
    for (const { quote, start, end } of quotes("confirmed")) {
      assert.ok(confirmed.some((c) => c[0] === quote && c[1] === start && c[2] === end), `${quote} in "${text}"`);
    }
    if (text) assert.deepEqual(gaps.map(({ category }) => category).sort(), [...missing].sort(), text);
  }
});

test("BrandGuard port raises the same findings, fixes and contrast ratios", () => {
  for (const { body, findings } of original.brandguard.copy) {
    assert.deepEqual(reviewCopy(body).map(({ rule, issue, start, end, fix }) => [rule, issue, start, end, fix]), findings, body);
  }
  for (const [text, background, ratio] of original.brandguard.contrast) {
    assert.ok(Math.abs(checkContrast(text, background).ratio - ratio) < 1e-9, `${text} on ${background}`);
  }
});
