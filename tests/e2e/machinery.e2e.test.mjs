import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import { pieces } from "../../data/machinery.js";
import { allowSlowGraphics, noGraphics, pageWidth, setTheme, violations, visitSite } from "./site.mjs";

const { open } = visitSite(3195);

const slider = (page) => page.getByRole("slider", { name: "Pull it apart" });
const wires = (page) => page.getByRole("button", { name: "Show the wires" });
const drawn = async (page) => Number((await page.getByText("times since you opened this page").innerText()).match(/drawn ([\d,]+) times/)[1].replace(",", ""));
const shown = (page) => page.locator("[data-piece=dial]").evaluate((mark) => Number(getComputedStyle(mark).opacity));

async function openTable(t, options = {}) {
  const page = await open(t, "/machinery", { ...options, before: allowSlowGraphics });
  if (!await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2")))) {
    t.skip("This browser can't draw 3D graphics");
    return null;
  }
  await slider(page).waitFor({ timeout: 90_000 });
  return page;
}
async function rests(page) {
  for (let before = -1, now = await drawn(page); before !== now; now = await drawn(page)) { before = now; await page.waitForTimeout(500); }
  return drawn(page);
}

test("the table can be pulled apart, turned and seen as wires, and it's only drawn while something moves", async (t) => {
  const page = await openTable(t, { reducedMotion: "reduce" });
  if (!page) return;
  let before = await rests(page);
  assert.equal(await slider(page).inputValue(), "100");
  assert.equal(await shown(page), 1);
  await slider(page).fill("0");
  assert.ok(await rests(page) > before);
  assert.equal(await shown(page), 0, "The numbers go away once it is together");
  assert.equal(await page.locator("[data-piece]:visible").count(), 0, "…and can't be clicked or reached with the keyboard");
  before = await drawn(page);
  await page.getByRole("button", { name: "Turn it" }).click();
  assert.ok(await rests(page) > before);

  const look = () => page.locator("canvas").screenshot();
  const solid = await look();
  await wires(page).click();
  assert.equal(await wires(page).getAttribute("aria-pressed"), "true");
  await rests(page);
  assert.ok(!solid.equals(await look()));
  for (const theme of ["light", "dark"]) { await setTheme(page, theme); assert.deepEqual(await violations(page), [], theme); }
  assert.deepEqual(page.errors, []);
});

test("it comes apart once by itself, and stops as soon as someone takes over", async (t) => {
  const page = await openTable(t);
  if (!page) return;
  await page.waitForFunction(() => Number(document.querySelector("input[type=range]").value) < 40, null, { timeout: 60_000 });
  await slider(page).fill("60");
  await rests(page);
  assert.equal(await slider(page).inputValue(), "60");
  // Dragging turns it.
  const before = await drawn(page), { x, y, width, height } = await page.locator("canvas").boundingBox();
  await page.mouse.move(x + width * 0.6, y + height * 0.45);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.35, y + height * 0.45, { steps: 6 });
  await page.mouse.up();
  assert.ok(await rests(page) > before);
  assert.deepEqual(page.errors, []);
});

test("without 3D or JavaScript there is a picture with the same numbers, and nothing that doesn't work", async (t) => {
  for (const options of [{ before: noGraphics }, { javaScriptEnabled: false }]) {
    const page = await open(t, "/machinery", options);
    await page.waitForTimeout(options.before ? 2500 : 0);
    assert.ok(await page.getByRole("img", { name: /card table in pieces/ }).isVisible());
    assert.equal(await page.locator("main button:visible, main input:visible").count(), 0);
    for (const [index, { key, name, text }] of pieces.entries()) {
      await page.locator(`[data-piece=${key}]`).click();
      const entry = page.locator("main li").nth(index);
      assert.equal(await entry.getAttribute("id"), key);
      await page.waitForURL(({ hash }) => hash === `#${key}`);
      assert.ok(await entry.getByRole("heading", { name }).isVisible() && await entry.getByText(text).isVisible());
    }
    assert.deepEqual(page.errors, []);
  }
});

test("every page has the way there, and it fits every screen", async (t) => {
  const page = await open(t, "/", { before: noGraphics });
  for (const route of ["/", "/projects", "/projects/flowforge", "/resume"]) {
    await page.visit(route);
    await page.locator(".site-footer").getByRole("link", { name: "Behind the machinery" }).click();
    await page.waitForURL("**/machinery");
  }
  for (const [route, name] of [["/", "See how this table works"], ["/", "take it apart"], ["/projects", "See how it works"]]) {
    await page.visit(route);
    await page.getByRole("link", { name }).click();
    await page.waitForURL("**/machinery");
  }
  for (const width of [320, 375, 768, 899, 900, 1100, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await pageWidth(page) <= width, `Too wide at ${width}px`);
  }
  assert.deepEqual(page.errors, []);
});

test("the link to the snow globe shows it at once, for this visit only", async (t) => {
  const page = await open(t, "/machinery", { look: "classic", before: noGraphics }), look = () => page.evaluate(() => document.documentElement.dataset.edition);
  await page.getByRole("link", { name: "See it in a snow globe" }).click();
  await page.waitForURL("**/?edition=winter");
  await page.getByRole("button", { name: "Shake the globe" }).waitFor();
  assert.equal(await look(), "winter");
  // Back and forth it stays, and a new visit has the visitor's own look again.
  await page.goBack();
  await page.getByRole("link", { name: "Back to the table" }).click();
  await page.waitForURL((address) => address.pathname === "/" && !address.search);
  assert.equal(await look(), "winter");
  await page.visit("/");
  assert.equal(await look(), "classic");
  assert.deepEqual(page.errors, []);
});

test("the code that draws the table is as small as the page says", () => {
  const { files } = JSON.parse(fs.readFileSync(".next/react-loadable-manifest.json", "utf8"))["components/Collection.jsx -> @/lib/clockwork/stage"];
  const bytes = files.reduce((sum, file) => sum + gzipSync(fs.readFileSync(`.next/${file}`)).length, 0);
  assert.ok(bytes < 20_000, `${bytes} bytes`);
});
