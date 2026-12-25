import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { numeral } from "../../data/cards.js";
import { projects } from "../../data/projects.js";

const file = (path) => fs.readFileSync(new URL(`../../${path}`, import.meta.url));
const slugs = [...projects.map(({ slug }) => slug), "star"];

test("card numbers are written in Roman numerals", () => {
  assert.deepEqual([1, 3, 4, 5, 9, 12, 14, 38].map(numeral), ["I", "III", "IV", "V", "IX", "XII", "XIV", "XXXVIII"]);
});

test("card artwork is 350 by 350 and small enough for a phone", () => {
  for (const slug of slugs) {
    const image = file(`public/cards/${slug}.webp`);
    assert.equal(image.toString("latin1", 0, 4) + image.toString("latin1", 8, 16), "RIFFWEBPVP8 ", slug);
    assert.deepEqual([image.readUInt16LE(26) & 0x3fff, image.readUInt16LE(28) & 0x3fff], [350, 350], slug);
    assert.ok(image.length < 26_000, `${slug}.webp is ${image.length} bytes`);
  }
});

test("share images have a readable copy of every card", () => {
  let total = 0;
  for (const slug of slugs) {
    const image = file(`assets/cards/${slug}.jpg`);
    assert.equal(image.readUInt16BE(0), 0xffd8, `${slug}.jpg is not a JPEG`);
    total += image.length;
  }
  assert.ok(total < 600_000, `The copies add up to ${total} bytes`);
});

// The licence reserves the name "IM Fell" for the original fonts, so these copies go by another one.
test("the share image font keeps its own name and can set every title", () => {
  const name = [..."Collection Roman"].map((letter) => `\0${letter}`).join("");
  assert.ok(file("assets/fonts/collection-roman.ttf").includes(name, 0, "latin1"));
  for (const line of projects.flatMap((project) => [project.name, project.tagline])) assert.match(line, /^[A-Za-zé0-9 !&'(),./:;?–—‘’“”-]+$/, "The card fonts have no glyph for part of this title");
});
