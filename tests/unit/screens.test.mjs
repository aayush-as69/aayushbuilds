import test from "node:test";
import assert from "node:assert/strict";

import { projects } from "../../data/projects.js";
import { screenCorners } from "../../lib/clockwork/objects/laptop.js";
import { cuesOf, lengthOf, paint } from "../../lib/screens/paint.js";
import { CORNERS, layOnto } from "../../lib/screens/place.js";
import { SCENE, stories } from "../../lib/screens/stories.js";
import { SOUNDS } from "../../lib/sound.js";

test("every project has a story with a scene for each of its steps, and sounds that exist", () => {
  assert.deepEqual(Object.keys(stories).sort(), projects.map(({ slug }) => slug).sort());
  for (const { slug, steps } of projects) {
    const story = stories[slug];
    assert.equal(story.scenes.length, steps.length, slug);
    for (const { cues } of story.scenes) for (const [at] of cues) assert.ok(at >= 0 && at < SCENE, `${slug} has a sound at ${at}`);
    for (const [, name] of cuesOf(story)) assert.ok(SOUNDS[name], `${slug} asks for the sound "${name}"`);
  }
});

// A stand-in for a canvas that only checks that it is always told to draw at real places.
function strictPaper(told) {
  const canvas = { width: 720, height: 450 };
  return new Proxy({ canvas, globalAlpha: 1, letterSpacing: "" }, {
    get(kept, name) {
      if (name in kept) return kept[name];
      return (...values) => {
        for (const value of values.flat()) assert.ok(typeof value !== "number" || Number.isFinite(value), `${String(name)}(${values})`);
        told.push(name);
        return name === "measureText" ? { width: String(values[0]).length * 40 } : undefined;
      };
    },
  });
}

test("every moment of every story can be drawn", (t) => {
  globalThis.Path2D = class {};
  t.after(() => { delete globalThis.Path2D; });
  for (const { slug, steps } of projects) {
    const story = stories[slug], titles = steps.map(({ title }) => title);
    for (let seconds = 0; seconds < lengthOf(story); seconds += 0.04) {
      const told = [];
      paint(strictPaper(told), { story, titles, seconds, fonts: { sans: "a", roman: "b" } });
      assert.equal(told.filter((name) => name === "save").length, told.filter((name) => name === "restore").length, `${slug} at ${seconds}`);
    }
  }
});

test("the screens lie where the 3D model puts them", () => {
  screenCorners({ width: 1600, height: 1000 }).forEach((corner, i) => corner.forEach((value, axis) => {
    assert.ok(Math.abs(value - CORNERS[i][axis]) < 1e-4, `Corner ${i} should be ${corner}: update lib/screens/place.js`);
  }));

  const corners = CORNERS.map(([x, y]) => [x * 400, y * 250]);
  const m = layOnto(720, 450, corners).slice(9, -1).split(",").map(Number);
  [[0, 0], [720, 0], [720, 450], [0, 450]].forEach(([x, y], i) => {
    const deep = m[3] * x + m[7] * y + m[15];
    assert.ok(Math.hypot((m[0] * x + m[4] * y + m[12]) / deep - corners[i][0], (m[1] * x + m[5] * y + m[13]) / deep - corners[i][1]) < 1e-6, `Corner ${i}`);
  });
});
