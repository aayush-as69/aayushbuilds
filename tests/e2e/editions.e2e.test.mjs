import test from "node:test";
import assert from "node:assert/strict";
import { visitSite, violations, pageWidth } from "./site.mjs";

const { open } = visitSite(3194);
const launcher = (page) => page.getByRole("button", { name: /^Seasonal editions,/ });
const dialog = (page) => page.getByRole("dialog");
const edition = (page) => page.locator("html").getAttribute("data-edition");

async function choose(page, key) {
  await launcher(page).click();
  await dialog(page).locator(`[data-option="${key}"]`).click();
  await dialog(page).waitFor({ state: "hidden" });
}

test("keyboard selection, close and reload keep appearance and edition independent", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce" });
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
  const page = await open(t, "/", { timezoneId: "America/New_York", reducedMotion: "reduce" });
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
  await page.getByText("00:00 IST", { exact: true }).waitFor();
  await page.getByRole("button", { name: "2026 in review" }).click();
  assert.equal(await dialog(page).getByRole("link").count(), 3);
  assert.deepEqual(await violations(page), []);
  await page.keyboard.press("Escape");
  await page.clock.setFixedTime(new Date("2027-01-02T18:30:00Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
  assert.equal(await edition(page), "classic");
  assert.equal(await page.getByRole("button", { name: "2026 in review" }).count(), 0);
  assert.deepEqual(page.errors, []);
});

test("all editions fit without WebGL, accept card turns and respect reduced motion", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce", before: () => {
    HTMLCanvasElement.prototype.getContext = () => null;
  } });
  const cards = page.getByRole("region", { name: "Project cards" });
  for (const width of [1440, 390, 320, 560, 820, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const key of ["christmas", "diwali", "holi", "new-year", "classic"]) {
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
