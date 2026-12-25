import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { projects } from "../../data/projects.js";
import { KINDS } from "../../lib/clockwork/winter/living.js";
import { cardAt, footAt } from "../../lib/clockwork/objects/cards.js";
import { facing, glassFor, onCard } from "../../lib/clockwork/winter/scene.js";
import { createWeather, FIELDS } from "../../lib/clockwork/winter/weather.js";

const options = { width: 900, height: 700, card: { x: 450, y: 320, width: 160 }, lean: [0, 0] };
const sheet = { x: 300, y: 0, width: 900, height: 700 };
const run = (weather, seconds, how) => { for (let t = 0; t < seconds; t += 1 / 30) weather.step(1 / 30, how); };

test("every project comes to life in winter, and has its pictures", () => {
  assert.deepEqual([...KINDS].sort(), projects.map(({ slug }) => slug).sort());
  for (const slug of KINDS) for (const file of [`wide/${slug}.avif`, `wide/${slug}.webp`, `narrow/${slug}.avif`]) {
    const { size } = fs.statSync(new URL(`../../public/table/winter/${file}`, import.meta.url));
    assert.ok(size > 8000 && size < (file.endsWith("avif") ? 70_000 : 170_000), `${file} is ${size} bytes`);
  }
});

test("snow stays inside the glass, settles while the table rests and flies up when it is shaken", () => {
  const weather = createWeather({ inside: 60, spare: 80, outside: 30 }), { snow } = weather, { view, zoom } = facing(options);
  const flakes = () => {
    const { behind, front } = weather.place({ view, sheet, size: [1200, 700], zoom });
    const all = Array.from({ length: behind + front }, (_, i) => [...weather.air.subarray(i * FIELDS, (i + 1) * FIELDS)]);
    assert.ok(all.flat().every(Number.isFinite));
    return all;
  };
  weather.fit(glassFor(8.8));
  flakes();
  const before = snow.table;
  run(weather, 20);
  assert.ok(snow.table > before, "more snow after a while");
  const resting = flakes().length;

  weather.shake(1);
  run(weather, 0.8);
  assert.ok(weather.storm > 0.5 && flakes().length > resting, "a storm brings more flakes");
  assert.ok(snow.table < before, "and takes them from the table");
  // Inside the glass is between the reader and the far side of the table, and no wider than the glass.
  for (const [x, , far] of flakes().filter(([, , distance]) => distance > 16 && distance < 34)) assert.ok(Math.abs(x - 750) < 2.35 * 160, `a flake at ${x}, ${far} away`);
  run(weather, 14);
  assert.equal(weather.storm, 0);

  snow.cards.fill(1);
  run(weather, 1, { spin: 4 });
  assert.ok(Math.max(...snow.cards) < 0.5, "a turning table loses its snow");
});

test("a pointer finds its place on a card", () => {
  const model = cardAt(footAt([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], 0, 1), 1, 0);
  const [across, down] = onCard(options, model, [450, 320]);
  assert.ok(Math.abs(across - 0.5) < 0.02 && Math.abs(down - 0.5) < 0.05, `${across}, ${down}`);
  assert.equal(onCard(options, model, [20, 20]), null);
});
