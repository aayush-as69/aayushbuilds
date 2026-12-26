import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { labels } from "../../data/editions.js";
import { looks } from "../../data/looks.js";
import { projects } from "../../data/projects.js";
import { COUNT, STEP } from "../../lib/clockwork/objects/cards.js";
import { SOUNDS } from "../../lib/sound.js";

const root = new URL("../../", import.meta.url), file = (name) => new URL(name, root);

// Just enough of a page for a look to run in: every drawing call is accepted and does nothing.
const paper = () => new Proxy({}, { get: (kept, name) => kept[name] ?? (() => paper()), set: (kept, name, value) => { kept[name] = value; return true; } });
Object.assign(globalThis, {
  document: { createElement: () => ({ getContext: paper }), documentElement: {} },
  getComputedStyle: () => ({ getPropertyValue: () => "serif" }), devicePixelRatio: 1,
  Image: class { decode() { return Promise.resolve(); } },
});
const cards = projects.map(({ slug, name }) => ({ slug, name }));
const rest = { turn: 0, front: 0, forward: Array.from({ length: COUNT }, (_, i) => Number(i === 0)), lift: Array(COUNT).fill(0), spin: 0 };

for (const [name, { act, turn, tile, lines }] of Object.entries(looks)) test(`${name} has everything a look needs`, async () => {
  const { paint, live, back, sounds = {} } = await import(file(`lib/clockwork/looks/${name}.js`));
  assert.ok(labels[name] && act && lines && /^#[0-9a-f]{6}$/.test(tile));
  assert.ok(turn in SOUNDS || turn in sounds);
  assert.match(paint.enamel, /vec3 enamel\(float tone, int who, float other\)/);
  if (back) assert.ok(fs.existsSync(file(`public${back}`)));
  assert.ok(fs.existsSync(file(`public/editions/${name}/icon.svg`)));

  // Its colours stay on the top of the homepage while this look is on, also when someone goes on to another page.
  const styles = fs.readFileSync(file(`app/looks/${name}.css`), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, "");
  for (const [, selectors] of styles.matchAll(/(?:^|[{}])\s*([^@{}\s][^{}]*)\{/g)) {
    assert.ok(selectors.includes(`html[data-edition="${name}"]`) && /\.band|body:has\(\.band\)/.test(selectors), selectors.trim());
  }

  // At rest nothing changes on the table itself, and for whoever asked for less motion nothing moves at all.
  const quiet = live({ cards, still: true, small: false, flat: false, play() {}, onward() {} }), awake = live({ cards, still: false, small: true, flat: false, play() {}, onward() {} });
  for (let i = 0; i < 1200; i += 1) { quiet.step(1 / 60, rest); awake.step(1 / 60, rest); }
  for (let i = 0; i < 60; i += 1) { assert.ok(!quiet.step(1 / 60, rest) || quiet.step(1 / 60, rest) > 0); assert.notEqual(awake.step(1 / 60, rest), "table"); }

  // The button starts something, and it ends by itself.
  awake.act();
  let busy = 0;
  for (let i = 0; i < 1500; i += 1) if (awake.step(1 / 60, rest) === "table") busy += 1;
  assert.notEqual(awake.step(1 / 60, rest), "table", `${name} is still busy after 25 seconds`);
  for (const value of Object.values(awake.values?.() ?? {})) assert.ok([value].flat().every((number) => (number instanceof Float32Array ? number.every(Number.isFinite) : Number.isFinite(number))));
  awake.turned?.(3);
  awake.touch?.({ type: "press", x: 10, y: 10, card: 2, place: null });
  awake.touch?.({ type: "move", x: 10, y: 10, card: null, place: [2, 7] });
  awake.step(1 / 60, { ...rest, turn: 3 * STEP, front: 3 });
});

// Someone may open the page in the middle of it.
for (const early of [13, 7]) test(`with ${early} seconds left of the year in India each card comes forward and lights up, and midnight strikes once`, async (t) => {
  const { live } = await import(file("lib/clockwork/looks/new-year.js"));
  const midnight = Date.parse("2026-12-31T18:30:00Z"), heard = [], start = 4;
  let front = start;
  t.mock.timers.enable({ apis: ["Date"], now: midnight - early * 1000 });
  const look = live({ cards, still: false, small: false, flat: false, play: (sound) => heard.push(sound), onward(steps) { front = (front + steps) % COUNT; } });
  const lit = () => [...look.values().uLit].filter((light) => light > 0.3).length;
  const until = (left) => { while (midnight - Date.now() > left) { t.mock.timers.tick(20); look.step(0.02, { ...rest, front }); } };
  if (early > 12) {
    until(12_100);
    assert.equal(lit(), 0);
  }
  for (let hour = Math.max(1, 13 - early); hour <= 12; hour += 1) {
    until((12 - hour) * 1000 + 400);
    assert.equal(lit(), hour, `${12 - hour} seconds to go`);
    assert.equal(front, (start + hour - Math.max(1, 13 - early)) % COUNT);
    assert.ok(look.values().uLit[front] > 0.5, "The card in front is the one that has just lit up");
  }
  assert.deepEqual(heard, []);
  until(-100);
  assert.deepEqual(heard, ["midnight"]);
  if (early > 12) assert.equal(front, start, "The table has gone once around");
  assert.ok(look.values().uAll > 0.8);
  until(-9000);
  assert.deepEqual([lit(), look.values().uAll, heard.length, look.step(0.02, { ...rest, front })], [0, 0, 1, "air"]);
});
