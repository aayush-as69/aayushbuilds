import test from "node:test";
import assert from "node:assert/strict";
import { drawing, pieces } from "../../data/machinery.js";
import { buildPieces, compose, offsets, pins, ROOM, triangles } from "../../lib/clockwork/apart.js";
import { point } from "../../lib/clockwork/math.js";
import { STRIDE } from "../../lib/clockwork/mesh.js";
import { COUNT, STEP } from "../../lib/clockwork/objects/cards.js";
import { SMALL, TEETH } from "../../lib/clockwork/objects/table.js";
import { JARGON } from "../jargon.mjs";

const { mesh, groups } = buildPieces();
const picture = { width: 1000, height: (1000 * ROOM.tall) / ROOM.wide, pixels: 1, faces: [] };

test("the table starts out whole, and its pieces come apart in order", () => {
  assert.ok(Object.values(offsets(0)).every((up) => up === 0));
  for (const apart of [0.3, 0.6, 1]) {
    const { cards, dial, band, gear, foot } = offsets(apart);
    assert.ok(cards > dial && dial >= band && band >= gear && gear >= foot, `At ${apart}`);
  }
});

test("no piece ever leaves the picture, and no number does", () => {
  for (const apart of [0, 0.25, 0.5, 0.75, 1]) {
    for (const turn of [0, STEP / 3, STEP / 2]) {
      const { solid, view } = compose(groups, { ...picture, turn, apart });
      for (const { start, count, model } of solid) {
        for (let i = start; i < start + count; i += 5) {
          const at = mesh.triangles[i] * STRIDE, place = point(model, mesh.vertices.slice(at, at + 3));
          const far = view[3] * place[0] + view[7] * place[1] + view[11] * place[2] + view[15];
          for (const side of point(view, place).slice(0, 2)) assert.ok(Math.abs(side / far) < 0.985, `Cut off at ${apart}, turned by ${turn}`);
        }
      }
    }
    for (const { x, y } of Object.values(pins(apart))) assert.ok(x > 0 && x < 100 && y > 0 && y < 100);
  }
});

test("the page tells the truth about its pieces, in plain words", () => {
  assert.deepEqual(pieces.map(({ key }) => key).sort(), Object.keys(pins(1)).sort());
  const { gear, crank, band } = Object.fromEntries(pieces.map(({ key, text }) => [key, text]));
  assert.ok(gear.startsWith(`${TEETH} teeth, twelve for every card`) && TEETH / COUNT === 12);
  assert.ok(crank.includes(`${SMALL} teeth`) && crank.includes("six times") && TEETH / SMALL === 6);
  assert.ok(band.includes("twelve times") && COUNT === 12);
  const count = triangles(compose(groups, { ...picture, turn: 0, apart: 1 }).solid);
  assert.ok(Number.isInteger(count) && count > 20000);
  for (const text of [...pieces.map((piece) => piece.text), ...drawing.map((each) => each.text("30,036"))]) {
    assert.doesNotMatch(text, JARGON);
    assert.doesNotMatch(text, /[—'"]/);
    assert.match(text, /^[\p{Lu}\d][^]*[.]$/u);
  }
});
