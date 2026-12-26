import assert from "node:assert/strict";
import test from "node:test";
import { choiceOf, clockAt, editionAt, labels, untilMidnight } from "../../data/editions.js";

const ist = (date, time = "00:00:00") => Date.parse(`${date}T${time}+05:30`);

test("the calendar uses midnight in India and moves on after every edition", () => {
  for (const [name, first, after, before = "classic", next = "classic"] of [
    ["christmas", "2026-12-24", "2026-12-27", "classic", "winter"],
    ["winter", "2026-12-27", "2026-12-31", "christmas", "new-year"],
    ["new-year", "2026-12-31", "2027-01-03", "winter", "winter"],
    ["winter", "2027-01-03", "2027-01-15", "new-year", "classic"],
    ["republic-day", "2027-01-26", "2027-01-27"],
    ["holi", "2027-03-21", "2027-03-24"],
    ["monsoon", "2027-07-01", "2027-07-08"],
    ["independence-day", "2027-08-15", "2027-08-16"],
    ["engineers-day", "2027-09-15", "2027-09-16"],
    ["diwali", "2027-10-28", "2027-10-31"],
    ["holi", "2028-03-10", "2028-03-13"],
    ["diwali", "2028-10-16", "2028-10-19"],
  ]) {
    assert.equal(editionAt(ist(first) - 1), before);
    for (let now = ist(first); now < ist(after); now += 3_600_000) assert.equal(editionAt(now), name);
    assert.equal(editionAt(ist(after) - 1), name);
    assert.equal(editionAt(ist(after)), next);
  }
  assert.equal(editionAt(ist("2029-10-17")), "classic");
  assert.equal(editionAt(ist("2030-01-02")), "new-year");
});

test("manual editions and Classic win over the calendar, invalid data falls back to automatic", () => {
  const christmas = ist("2026-12-25");
  for (const value of [null, "", "constructor", "__proto__", "bad"]) {
    assert.equal(choiceOf(value), "auto");
    assert.equal(editionAt(christmas, value), "christmas");
  }
  for (const pick of Object.keys(labels).filter((name) => name !== "auto")) assert.equal(editionAt(christmas, pick), pick);
});

test("countdown, hands and the next refresh agree across New Year", () => {
  const midnight = Date.parse("2026-12-31T18:30:00.000Z");
  assert.equal(untilMidnight(midnight - 1), 1);
  assert.equal(untilMidnight(midnight), 86_400_000);
  assert.equal(clockAt(midnight - 86_400_000).countdown, "24:00:00");
  assert.equal(clockAt(midnight - 1).countdown, "00:00:01");
  assert.deepEqual(clockAt(midnight), { year: 2027, hour: 0, minute: 0, time: "00:00", countdown: null, fresh: true });
  assert.equal(clockAt(ist("2027-01-03", "00:00:00")).fresh, false);
  assert.equal(clockAt(ist("2027-01-02", "15:30:00")).hour, 105);
});
