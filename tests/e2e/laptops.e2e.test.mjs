import test from "node:test";
import assert from "node:assert/strict";
import { featured } from "../../data/projects.js";
import { violations, visitSite } from "./site.mjs";

const { open } = visitSite(3198);

// Counts the sounds that start, since a test can't hear them.
function countSounds() {
  window.sounds = 0;
  for (const kind of [OscillatorNode, AudioBufferSourceNode]) {
    const { start } = kind.prototype;
    kind.prototype.start = function count(...when) { window.sounds += 1; return start.apply(this, when); };
  }
}

const laptops = (page) => page.locator("#work [data-picture]");
const lids = (page) => laptops(page).evaluateAll((all) => all.map(({ dataset }) => dataset.lid ?? "open"));
const playing = (page) => page.locator("[data-picture][data-playing]");
const until = (page, check, value) => page.waitForFunction(check, value, { timeout: 15_000 });
const allOpen = () => !document.querySelector("#work [data-lid]");

test("the laptops open when someone reaches them, and then play one at a time", async (t) => {
  const page = await open(t, "/", { viewport: { width: 1200, height: 760 } });
  await until(page, () => document.querySelectorAll('#work [data-lid="waiting"]').length === 6);
  assert.equal(await playing(page).count(), 0);

  await page.locator("#work").evaluate((element) => element.scrollIntoView());
  await until(page, () => document.querySelector('#work [data-lid="opening"]'));
  await until(page, allOpen);
  await playing(page).first().waitFor();
  assert.equal(await playing(page).count(), 1);
  assert.equal(await playing(page).getAttribute("data-picture"), featured[0].slug);

  await page.evaluate(() => window.scrollTo(0, 0));
  await until(page, () => !document.querySelector("[data-playing]"));
  assert.deepEqual(await lids(page), featured.map(() => "open"), "They stay open");
  await page.getByRole("link", { name: "Résumé", exact: true }).first().click();
  await page.waitForURL("**/resume");
  await page.goBack();
  await laptops(page).first().waitFor();
  assert.deepEqual(await lids(page), featured.map(() => "open"), "They stay open when someone comes back");
  assert.deepEqual(page.errors, []);
});

test("sound comes only when someone asks for it, and stop means stop", async (t) => {
  const page = await open(t, "/projects/annsetu", { before: countSounds });
  const sounds = () => page.evaluate(() => window.sounds);
  const top = page.locator("header"), laptop = page.locator("[data-picture]");
  await laptop.scrollIntoViewIfNeeded();
  await playing(page).waitFor();
  assert.equal(await sounds(), 0, "Nothing makes a sound by itself");

  // It can join a laptop that is already playing, and leave again.
  await laptop.getByRole("button", { name: "Turn sound on" }).click();
  await until(page, () => window.sounds > 3);
  await laptop.getByRole("button", { name: "Turn sound off" }).click();
  const before = await sounds();
  await page.waitForTimeout(1200);
  assert.equal(await playing(page).count(), 1, "The screen plays on");
  assert.equal(await sounds(), before, "The sound doesn’t");

  await page.getByRole("button", { name: "Stop AnnSetu" }).click();
  await laptop.getByRole("button", { name: "Turn sound on" }).waitFor({ state: "hidden" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await laptop.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  assert.equal(await playing(page).count(), 0, "Nothing starts again by itself");

  // Whoever switched the sound off doesn't get it back by playing a laptop.
  await page.getByRole("button", { name: "Play AnnSetu", exact: true }).click();
  await playing(page).waitFor();
  await page.waitForTimeout(1200);
  assert.equal(await sounds(), before, "It plays without sound");
  await top.getByRole("button", { name: "Turn sound on" }).waitFor();

  // Everyone else gets it with their tap.
  await page.evaluate(() => localStorage.removeItem("ab:sound"));
  await page.reload();
  await laptop.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Stop AnnSetu" }).click();
  await page.getByRole("button", { name: "Play AnnSetu with sound" }).click();
  await until(page, () => window.sounds > 0);

  // Only a switch is remembered for the next visit.
  await page.reload();
  await top.getByRole("button", { name: "Turn sound on" }).click();
  await until(page, () => window.sounds > 0);
  await page.reload();
  await top.getByRole("button", { name: "Turn sound off" }).waitFor();
  assert.deepEqual(page.errors, []);
});

test("pointing at a laptop plays it at once", async (t) => {
  const page = await open(t, "/projects", { viewport: { width: 1200, height: 1500 } });
  await until(page, () => document.querySelector("[data-playing]"));
  await page.locator('li:has([data-picture="briefready"])').hover();
  await page.locator('[data-picture="briefready"][data-playing]').waitFor();
  assert.equal(await playing(page).count(), 1);
});

test("with less motion nothing opens or plays by itself, but the button still works", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce" });
  await page.locator("#work").evaluate((element) => element.scrollIntoView());
  await until(page, allOpen);
  await page.waitForTimeout(1500);
  assert.equal(await playing(page).count(), 0);
  await page.getByRole("button", { name: "Play FlowForge with sound" }).press("Enter");
  await page.locator('[data-picture="flowforge"][data-playing]').waitFor();
});

test("laptops don’t stay shut when the pictures of them opening never arrive", async (t) => {
  const page = await open(t, "/projects", {
    before: () => {
      const { decode } = HTMLImageElement.prototype;
      HTMLImageElement.prototype.decode = function slow() { return this.src.endsWith("/opening.webp") ? new Promise(() => {}) : decode.call(this); };
    },
  });
  await until(page, () => document.querySelector('[data-lid="waiting"]'));
  await until(page, () => !document.querySelector("[data-lid]"));
});

test("without JavaScript the laptops are simply open", async (t) => {
  const page = await open(t, "/projects", { javaScriptEnabled: false });
  assert.equal(await page.locator("[data-picture] span:visible").count(), 0);
  assert.equal(await page.locator("[data-picture] button:visible").count(), 0);
});

test("axe finds nothing wrong while a laptop plays", async (t) => {
  for (const viewport of [{ width: 1200, height: 900 }, { width: 390, height: 844 }]) {
    const page = await open(t, "/projects/handover", { viewport });
    await page.locator("[data-picture]").scrollIntoViewIfNeeded();
    await playing(page).waitFor();
    assert.deepEqual(await violations(page), []);
  }
});
