import test from "node:test";
import assert from "node:assert/strict";
import { labels } from "../../data/editions.js";
import { looks } from "../../data/looks.js";
import { contrast, visitSite, violations, pageWidth, setTheme } from "./site.mjs";

const { open } = visitSite(3194);
const launcher = (page) => page.getByRole("button", { name: /^Seasonal editions,/ });
const dialog = (page) => page.getByRole("dialog");
const edition = (page) => page.locator("html").getAttribute("data-edition");
const everyLook = Object.keys(labels).filter((key) => key !== "auto");
const withButton = ["winter", ...Object.keys(looks)];

async function choose(page, key) {
  await launcher(page).click();
  await dialog(page).locator(`[data-option="${key}"]`).click();
  await dialog(page).waitFor({ state: "hidden" });
}

test("keyboard selection, close and reload keep appearance and edition independent", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce", look: "auto" });
  await launcher(page).press("Enter");
  assert.ok(await dialog(page).isVisible());
  assert.equal(await page.locator(":focus").getAttribute("data-option"), "auto");
  assert.deepEqual(await violations(page), []);
  await page.keyboard.press("Escape");
  assert.ok(await launcher(page).evaluate((el) => el === document.activeElement));
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await choose(page, "diwali");
  await page.visit("/");
  assert.equal(await edition(page), "diwali");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await choose(page, "classic");
  await page.visit("/");
  assert.equal(await edition(page), "classic");
  assert.equal(await page.locator('[src^="/editions/"]').count(), 0);
  await page.visit("/resume");
  assert.equal(await launcher(page).count(), 0);
  assert.deepEqual(page.errors, []);
});

test("snow pauses offscreen and by choice, while the crystal cards stay usable", async (t) => {
  const page = await open(t, "/", { viewport: { width: 390, height: 820 }, before: () => {
    HTMLCanvasElement.prototype.getContext = () => null;
  } });
  await choose(page, "christmas");
  const snow = page.locator("[data-snowfall]");
  const frames = page.locator('[data-crystal="picture"] img');
  const motion = () => snow.evaluate((sky) => sky.getAnimations({ subtree: true }).map((a) => a.playState));
  const toggle = page.getByRole("switch", { name: "Animate snowfall" });
  await frames.first().waitFor();
  assert.equal(await frames.count(), 5);
  await frames.evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
  assert.deepEqual(await motion(), ["running", "running", "running"]);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.locator('[data-snowfall="paused"]').waitFor();
  assert.deepEqual(await motion(), ["paused", "paused", "paused"]);
  await page.getByRole("banner").scrollIntoViewIfNeeded();
  await page.locator('[data-snowfall="falling"]').waitFor();
  await launcher(page).click();
  assert.deepEqual(await violations(page), []);
  await toggle.press("Space");
  assert.equal(await toggle.getAttribute("aria-checked"), "false");
  await page.keyboard.press("Escape");
  await page.visit("/");
  await page.locator('[data-snowfall="paused"]').waitFor();
  assert.deepEqual(await motion(), ["paused", "paused", "paused"]);
  await page.getByRole("button", { name: "Next project" }).click();
  assert.ok(await page.getByRole("region", { name: "Project cards" }).getByRole("link", { name: "AnnSetu" }).isVisible());
  await launcher(page).click();
  await toggle.click();
  await page.keyboard.press("Escape");
  await page.locator('[data-snowfall="falling"]').waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.deepEqual(await motion(), []);
  await choose(page, "classic");
  assert.equal(await snow.count(), 0);
  assert.equal(await frames.count(), 0);
  assert.deepEqual(page.errors, []);
});

test("automatic follows IST across midnight and manual Classic survives a date change", async (t) => {
  const page = await open(t, "/", { timezoneId: "America/New_York", reducedMotion: "reduce", look: "auto" });
  await page.clock.setFixedTime(new Date("2026-12-25T01:00:00Z"));
  await page.visit("/");
  assert.equal(await edition(page), "christmas");
  await choose(page, "classic");
  await page.clock.setFixedTime(new Date("2026-12-31T18:29:57Z"));
  await page.visit("/");
  assert.equal(await edition(page), "classic");
  await choose(page, "auto");
  assert.equal(await edition(page), "new-year");
  await page.getByText("00:00:03 to midnight IST").waitFor();
  await page.clock.setFixedTime(new Date("2026-12-31T18:30:00Z"));
  await page.getByText("Happy New Year", { exact: true }).waitFor();
  await page.getByRole("button", { name: "2026 in review" }).click();
  assert.equal(await dialog(page).getByRole("link").count(), 3);
  assert.deepEqual(await violations(page), []);
  await page.keyboard.press("Escape");
  for (const [now, next] of [["2027-01-02T18:30:00Z", "winter"], ["2027-01-14T18:29:00Z", "winter"], ["2027-01-14T18:30:00Z", "classic"]]) {
    await page.clock.setFixedTime(new Date(now));
    await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
    assert.equal(await edition(page), next);
    assert.equal(await page.getByRole("button", { name: "2026 in review" }).count(), 0);
  }
  assert.deepEqual(page.errors, []);
});

test("all editions fit without WebGL, accept card turns and respect reduced motion", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce", before: () => {
    HTMLCanvasElement.prototype.getContext = () => null;
  } });
  const cards = page.getByRole("region", { name: "Project cards" });
  for (const width of [1440, 390, 320, 560, 820, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const key of [...everyLook.filter((each) => each !== "classic"), "classic"]) {
      await choose(page, key);
      assert.equal(await edition(page), key);
      await page.evaluate(() => document.fonts.ready);
      await cards.locator("img").evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
      assert.ok(await pageWidth(page) <= width, `${key} overflows at ${width}`);
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      assert.ok(await cards.getByRole("link", { name: "FlowForge" }).isVisible());
      if (process.env.EDITION_SNAPSHOTS) await page.screenshot({ path: process.env.EDITION_SNAPSHOTS + "/" + key + "-" + width + ".png" });
      await page.getByRole("button", { name: "Next project" }).click();
      assert.ok(await cards.getByRole("link", { name: "AnnSetu" }).isVisible());
      await page.getByRole("button", { name: "Previous project" }).click();
    }
  }
  assert.deepEqual(page.errors, []);
});

test("a look stays behind on the homepage when someone goes on to another page", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce" });
  for (const key of everyLook) for (const theme of ["light", "dark"]) {
    await choose(page, key);
    await setTheme(page, theme);
    for (const [go, there] of [[() => page.locator('.site-footer a[href="/resume"]').click(), "**/resume"], [() => page.locator("#work li a").first().click(), "**/projects/flowforge"]]) {
      await go();
      await page.waitForURL(there);
      await page.locator("h1").waitFor();
      for (const part of [".site-header", ".site-footer"]) assert.deepEqual(await violations(page, part), [], `${part} after ${key} in ${theme} on ${there}`);
      await page.goBack();
      await page.locator("#work").waitFor();
    }
  }
  assert.deepEqual(page.errors, []);
});

for (const reducedMotion of ["reduce", "no-preference"]) test(`the buttons and the words under the cards are there at first sight, with motion: ${reducedMotion}`, async (t) => {
  const page = await open(t, "/", { reducedMotion });
  const ends = (locator) => locator.evaluate((element) => Math.round(element.getBoundingClientRect().bottom));
  const next = page.getByRole("button", { name: "Next project" }), words = page.locator("[data-view] [aria-live]");
  await page.evaluate(() => document.fonts.ready);
  // Phones, the first one with the browser's own bars in view: every look, down to the last word.
  const phones = [[390, 664], [360, 740], [375, 812], [390, 844], [412, 915]], screens = [[1024, 640], [1280, 720], [1366, 650], [1440, 900], [1920, 1000]];
  for (const key of everyLook) {
    await choose(page, key);
    for (const [width, height] of withButton.includes(key) ? [...phones, ...screens] : phones) {
      await page.setViewportSize({ width, height });
      assert.ok(await ends(words) <= height, `The words end at ${await ends(words)} on ${width}×${height} in ${key}`);
    }
    // Shorter ones show at least the arrows.
    await page.setViewportSize({ width: 390, height: 640 });
    assert.ok(await ends(next) <= 640, `The arrows end at ${await ends(next)} on 390×640 in ${key}`);
  }
});

test("on a phone the first screen follows the height without a step", async (t) => {
  const page = await open(t, "/", { viewport: { width: 375, height: 700 } });
  await page.evaluate(() => document.fonts.ready);
  for (const key of ["classic", "winter"]) {
    await page.setViewportSize({ width: 375, height: 700 });
    await choose(page, key);
    let before;
    for (let height = 700; height <= 860; height += 1) {
      await page.setViewportSize({ width: 375, height });
      const now = await page.evaluate(() => [document.querySelector("[data-card]").offsetWidth, parseFloat(getComputedStyle(document.querySelector("h1")).fontSize), document.querySelector("[data-view] [aria-live]").getBoundingClientRect().bottom]);
      now.forEach((size, i) => assert.ok(Math.abs(size - (before?.[i] ?? size)) <= 2, `${["The card", "The heading", "The caption"][i]} goes from ${before?.[i]} to ${size} at ${height} in ${key}`));
      before = now;
    }
  }
});

test("on the smallest phones the name and the buttons still share one line of the header", async (t) => {
  const page = await open(t, "/", { viewport: { width: 320, height: 740 } });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 345, 350, 355, 360]) {
    await page.setViewportSize({ width, height: 740 });
    // The menu is the second line. A third would make it 113px high.
    const { height } = await page.getByRole("banner").boundingBox();
    assert.ok(height < 90, `The header is ${height} high at ${width}px`);
    assert.equal(await launcher(page).getByText("Editions").isVisible(), width === 360);
  }
});

test("nothing that can be pressed disappears under the pointer", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce" });
  for (const key of withButton) for (const theme of ["light", "dark"]) {
    await choose(page, key);
    await setTheme(page, theme);
    for (const button of await page.locator("main button:visible, main .button, main .text-link").all()) {
      await button.scrollIntoViewIfNeeded();
      assert.ok(await contrast(button) >= 4.5, `${await button.innerText()} at rest in ${key}, ${theme}`);
      await button.hover();
      await page.waitForTimeout(60);
      assert.ok(await contrast(button) >= 4.5, `${await button.getAttribute("aria-label") ?? await button.innerText()} under the pointer in ${key}, ${theme}`);
    }
  }
});

// What is on a canvas, as one number that changes when the picture does.
const seen = (canvas) => canvas.evaluate((from) => {
  const small = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), paper = small.getContext("2d");
  paper.drawImage(from, 0, 0, 64, 64);
  return paper.getImageData(0, 0, 64, 64).data.reduce((sum, value, i) => (sum * 31 + value * (i % 7 + 1)) % 1_000_003, 7);
});

test("in winter it snows on the picture of the globe, until the snow is turned off or the globe is shaken", async (t) => {
  const page = await open(t, "/", { viewport: { width: 390, height: 844 }, before: () => {
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function get(type, ...rest) { return type === "webgl2" ? null : getContext.call(this, type, ...rest); };
  } });
  await choose(page, "winter");
  assert.deepEqual(await violations(page), []);
  assert.ok(await pageWidth(page) <= 390);
  const shake = page.getByRole("button", { name: "Shake the globe" }), snow = page.locator("[data-flakes]");
  await shake.scrollIntoViewIfNeeded();
  const moves = async () => { const before = await seen(snow); await page.waitForTimeout(500); return before !== await seen(snow); };
  await page.waitForFunction(() => document.querySelector("[data-flakes]").width > 320);
  await page.waitForTimeout(400);
  assert.ok(await moves(), "it snows");
  await launcher(page).click();
  await page.getByRole("switch", { name: "Animate snowfall" }).click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  assert.ok(!(await moves()), "it has stopped");
  await shake.click();
  await page.waitForTimeout(200);
  assert.ok(await moves(), "a storm runs its course all the same");
  // Less motion, asked for halfway, counts from that moment on.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(500);
  assert.ok(!(await moves()), "nothing moves any more");
  assert.ok(!(await shake.isVisible()));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await shake.waitFor();
  await page.getByRole("button", { name: "Next project" }).click();
  assert.ok(await page.getByRole("region", { name: "Project cards" }).getByRole("link", { name: "AnnSetu" }).isVisible());
  assert.deepEqual(page.errors, []);
});

test("the live snow globe thaws the front card, turns, survives a shake and gives way to another season", async (t) => {
  const page = await open(t, "/", { viewport: { width: 1280, height: 800 }, before: () => {
    // The software drawing used in tests is turned down by the site itself, so that is hidden from it here.
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function get(type, options) { return getContext.call(this, type, { ...options, failIfMajorPerformanceCaveat: false }); };
    const { getExtension } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.getExtension = function get(name) { return name === "WEBGL_debug_renderer_info" ? null : getExtension.call(this, name); };
  } });
  await choose(page, "winter");
  const cards = page.getByRole("region", { name: "Project cards" });
  await page.locator('[data-view="table"]').waitFor({ timeout: 60000 });
  await page.getByRole("button", { name: "Next project" }).click();
  assert.ok(await cards.getByRole("link", { name: "AnnSetu" }).isVisible());
  await page.getByRole("button", { name: "Shake the globe" }).click();
  await page.waitForTimeout(1500);
  assert.equal(await cards.getAttribute("data-view"), "table");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => document.querySelector("[data-air]").width > 300 && document.querySelector('[data-view="table"]'), null, { timeout: 60000 });
  // Without a graphics chip the last few pictures take a while.
  const look = () => page.screenshot({ clip: { x: 640, y: 80, width: 600, height: 520 } });
  let still = false;
  for (let tries = 0, before = await look(); tries < 30 && !still; tries += 1) {
    await page.waitForTimeout(900);
    const now = await look();
    still = now.equals(before);
    before = now;
  }
  assert.ok(still, "the globe comes to rest for whoever asks for less motion");
  await choose(page, "classic");
  assert.equal(await page.locator("[data-air]").count(), 0);
  await page.locator('[data-view="table"]').waitFor({ timeout: 60000 });
  assert.ok(await cards.getByRole("link", { name: "AnnSetu" }).isVisible());
  assert.deepEqual(page.errors, []);
});

// Where a browser can't draw the table, `live` is false and the look moves around a picture of it.
for (const live of [true, false]) test(`the button of each look plays ${live ? "on the live table" : "around the picture of the table"}`, async (t) => {
  const page = await open(t, "/", { viewport: { width: 1280, height: 800 }, before: live ? () => {
    // The software drawing used in tests is turned down by the site itself, so that is hidden from it here.
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function get(type, options) { return getContext.call(this, type, { ...options, failIfMajorPerformanceCaveat: false }); };
    const { getExtension } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.getExtension = function get(name) { return name === "WEBGL_debug_renderer_info" ? null : getExtension.call(this, name); };
  } : () => {
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function get(type, ...rest) { return type === "webgl2" ? null : getContext.call(this, type, ...rest); };
  } });
  const cards = page.getByRole("region", { name: "Project cards" });
  for (const [key, { act }] of Object.entries(looks)) {
    await choose(page, key);
    await page.locator(`[data-look="${key}"]`).waitFor({ state: "attached" });
    if (live) await page.locator('[data-view="table"]').waitFor({ timeout: 60000 });
    // Its canvas is the size of the page once something has been drawn on it.
    await page.waitForFunction(() => document.querySelector("[data-behind]").width > 300, null, { timeout: 30000 });
    await page.getByRole("button", { name: act }).click();
    await page.waitForTimeout(400);
    // The cards can still be turned by hand while it plays.
    const shown = () => cards.locator("[aria-live] a").innerText(), before = await shown();
    await page.getByRole("button", { name: "Next project" }).click();
    assert.notEqual(await shown(), before);
    assert.equal(await cards.getAttribute("data-view"), live ? "table" : "picture", key);
    assert.deepEqual(await violations(page), [], key);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.ok(!(await page.getByRole("button", { name: Object.values(looks).at(-1).act }).isVisible()));
  await choose(page, "classic");
  assert.equal(await page.locator("[data-behind], [data-scene], [data-near]").count(), 0);
  assert.deepEqual(page.errors, []);
});

test("whoever turns the table during the countdown keeps the project they chose", async (t) => {
  const page = await open(t, "/");
  await choose(page, "new-year");
  await page.waitForFunction(() => document.querySelector("[data-behind]").width > 300, null, { timeout: 30000 });
  const shown = () => page.locator("[data-view] [aria-live] a").innerText();
  await page.getByRole("button", { name: "Strike midnight" }).click();
  await page.waitForFunction(() => document.querySelector("[data-view] [aria-live] a").textContent !== "FlowForge", null, { timeout: 15000 });
  await page.getByRole("button", { name: "Previous project" }).click();
  const chosen = await shown();
  await page.waitForTimeout(2600);
  assert.equal(await shown(), chosen);
  assert.deepEqual(page.errors, []);
});

test("a shared link opens a look and a project without changing what the visitor had chosen", async (t) => {
  const page = await open(t, "/?edition=holi&project=handover", { look: "eid" });
  await page.getByRole("region", { name: "Project cards" }).getByRole("link", { name: "Handover" }).waitFor();
  assert.equal(await edition(page), "holi");
  assert.equal(await page.evaluate(() => localStorage.getItem("ab:edition")), "eid");

  // The menu says when each look comes, and copies such a link for the one on show.
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator('[aria-haspopup="dialog"]').click();
  assert.match(await page.locator('[data-option="republic-day"]').innerText(), /26 Jan/);
  await page.getByRole("button", { name: "Share the Holi look" }).click();
  await page.getByRole("button", { name: "Link copied" }).waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /\/\?edition=holi&project=handover$/);

  // Choosing another one ends the visit to the shared one, but not to its project.
  await page.locator('[data-option="monsoon"]').click();
  assert.equal(await edition(page), "monsoon");
  assert.equal(new URL(page.url()).search, "?project=handover");
  await page.visit("/?edition=nonsense");
  assert.equal(await edition(page), "monsoon");
  assert.deepEqual(page.errors, []);
});
