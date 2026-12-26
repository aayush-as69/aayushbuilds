import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { looks } from "../../data/looks.js";
import { projects } from "../../data/projects.js";
import { point } from "../../lib/clockwork/math.js";
import { compose, pick } from "../../lib/clockwork/scene.js";
import { COUNT, FRONT, STEP, TALL, WIDE } from "../../lib/clockwork/objects/cards.js";

const place = { width: 800, height: 600, card: { x: 420, y: 250, width: 190 }, lean: [0, 0] };
const rest = (turn) => ({
  ...place, turn, pixels: 1, fade: [0, 0, 0, 0], ground: [0, 0, 0], faces: [],
  forward: Array(COUNT).fill(0), lift: Array(COUNT).fill(0),
});
const groups = { top: {}, foot: {}, crank: {}, card: { stand: {}, edge: {}, front: {}, back: {} } };

test("the table on the homepage has a place for every project", () => {
  assert.equal(projects.length, COUNT, "lib/clockwork/objects/cards.js and the slots in shaders.js are made for this many cards");
});

test("the Ruby Deck can colour every face and patterned back separately from the table", () => {
  const faces = projects.map(({ slug }) => slug);
  const { solid } = compose(groups, { ...rest(0), faces, reverse: "back", signature: "signature" });
  assert.deepEqual(solid.filter((part) => part.cardSide === 1).map((part) => part.picture), faces);
  assert.deepEqual(solid.filter((part) => part.cardSide === -1).map((part) => part.picture), Array(COUNT).fill("back"));
  assert.ok(!solid.find((part) => part.picture === "signature").cardSide);
});

test("the front card stands exactly where the page wants it", () => {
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

// Where each kind of file keeps its size. A WebP that can be seen through has it in a different place.
function sizeOf(image, kind) {
  const at = image.indexOf("ispe") + 8;
  if (kind === "avif") return [image.readUInt32BE(at), image.readUInt32BE(at + 4)];
  if (image.toString("latin1", 12, 16) === "VP8X") return [24, 27].map((place) => image.readUIntLE(place, 3) + 1);
  return [26, 28].map((place) => image.readUInt16LE(place) & 0x3fff);
}

for (const look of ["table", "christmas", ...Object.keys(looks)]) test(`every card has correctly sized pictures for ${look}`, () => {
  const folderRoot = look === "table" ? "table" : `table/${look}`;
  const styles = fs.readFileSync(new URL("../../components/Collection.module.css", import.meta.url), "utf8");
  const widths = [...styles.matchAll(/ width: calc\(var\(--card\) \* ([\d.]+)\)/g)].map(([, cards]) => Number(cards));
  const [wide, narrow] = widths;
  const [, tall] = styles.match(/ height: calc\(var\(--card\) \* ([\d.]+)\); max-width/);
  // The looks from data/looks.js have small cards on a phone, so their wide picture is the right one there too.
  const kinds = [["wide", "avif", wide, 80_000], ["wide", "webp", wide, 130_000], ["narrow", "avif", narrow, 50_000]].slice(0, look in looks ? 2 : 3);
  for (const [folder, kind, across, most] of kinds) {
    for (const { slug } of projects) {
      const image = fs.readFileSync(new URL(`../../public/${folderRoot}/${folder}/${slug}.${kind}`, import.meta.url));
      const [width, height] = sizeOf(image, kind);
      assert.ok(Math.abs(width / height - across / tall) < 0.006, `Run node scripts/draw-pictures.mjs ${look}: ${folder}/${slug}.${kind} is ${width} by ${height}`);
      assert.ok(image.length < most, `${folder}/${slug}.${kind} is ${image.length} bytes`);
    }
  }
});
