import test from "node:test";
import assert from "node:assert/strict";

import { projects } from "../../data/projects.js";
import { point } from "../../lib/clockwork/math.js";
import { compose, pick } from "../../lib/clockwork/scene.js";
import { COUNT, FRONT, STEP, TALL, WIDE } from "../../lib/clockwork/objects/cards.js";

const place = { width: 800, height: 600, card: { x: 420, y: 250, width: 190 }, lean: [0, 0] };
const rest = (turn) => ({
  ...place, turn, pixels: 1, fade: [0, 0, 0, 0], ground: [0, 0, 0], faces: [],
  forward: Array(COUNT).fill(0), risen: Array(COUNT).fill(1), lift: Array(COUNT).fill(0),
});
const groups = { top: {}, foot: {}, crank: {}, card: { stand: {}, edge: {}, front: {}, back: {} } };

test("the table on the homepage has a place for every project", () => {
  assert.equal(projects.length, COUNT, "lib/clockwork/objects/cards.js and the slots in shaders.js are made for this many cards");
});

test("the front card stands exactly where the flat one was", () => {
  const { view } = compose(groups, rest(0));
  const seen = (corner) => {
    const [x, y, z] = corner;
    const depth = view[3] * x + view[7] * y + view[11] * z + view[15];
    const [across, up] = point(view, corner);
    return [((across / depth) * 0.5 + 0.5) * place.width, (0.5 - (up / depth) * 0.5) * place.height];
  };
  const [x, y] = seen(FRONT);
  assert.ok(Math.hypot(x - place.card.x, y - place.card.y) < 0.01, `The middle of the card is at ${x}, ${y}`);
  const [left] = seen([FRONT[0] - WIDE / 2, FRONT[1], FRONT[2]]), [right] = seen([FRONT[0] + WIDE / 2, FRONT[1], FRONT[2]]);
  assert.ok(Math.abs(right - left - place.card.width) < 0.01, `The card is ${right - left} wide`);
  assert.ok(Math.abs(TALL / WIDE - 7 / 5) < 0.001);
});

test("a click finds the card under it, wherever the table has turned to", () => {
  const { x, y, width } = place.card;
  for (let front = 0; front < COUNT; front += 1) {
    const at = (across) => pick({ ...place, turn: front * STEP, front }, [x + across * width, y]);
    assert.equal(at(0), front);
    assert.equal(at(1), (front + 1) % COUNT, "The next card stands to the right");
    assert.equal(at(-1), (front + COUNT - 1) % COUNT, "The one before stands to the left");
  }
  assert.equal(pick({ ...place, turn: 0, front: 0 }, [5, 595]), null);
});
