import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { projects } from "../../data/projects.js";
import { visitSite } from "./site.mjs";

const { url, open } = visitSite(3196);
const phone = { viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true };
const names = projects.map(({ name }) => name);

// The table only appears where the graphics are fast. Tests may run without a graphics chip, so let it in anyway…
function allowSlowGraphics() {
  try { localStorage.setItem("ab:snowfall", "paused"); } catch { /* No storage on this page */ } // or it would never come to rest
  const { getContext } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.getContext = function get(type, options) {
    return getContext.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
  };
  const { getExtension } = WebGL2RenderingContext.prototype;
  WebGL2RenderingContext.prototype.getExtension = function get(name) {
    return name === "WEBGL_debug_renderer_info" ? null : getExtension.call(this, name);
  };
}
// …or keep it out.
function noGraphics() {
  HTMLCanvasElement.prototype.getContext = () => null;
}

const collection = (page) => page.getByRole("region", { name: "Project cards" });
const caption = (page) => collection(page).locator("[aria-live]").getByRole("link");
const next = (page) => page.getByRole("button", { name: "Next project" });
const previous = (page) => page.getByRole("button", { name: "Previous project" });
// Marks where the front card stands.
const place = (page) => page.locator("[data-card]").first();
const picture = (page, slug) => collection(page).locator(`img[src$="/wide/${slug}.webp"]`).first();

async function shows(page, name) {
  await caption(page).filter({ hasText: name }).waitFor();
  const { slug, tagline } = projects.find((project) => project.name === name);
  assert.equal(await caption(page).getAttribute("href"), `/projects/${slug}`);
  assert.ok(await collection(page).getByText(tagline).isVisible());
}

async function openTable(t, options = {}) {
  const page = await open(t, "/", { ...options, before: allowSlowGraphics });
  if (!await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2")))) {
    t.skip("This browser can't draw 3D graphics");
    return null;
  }
  await collection(page).and(page.locator("[data-view=table]")).waitFor({ timeout: 90_000 });
  return page;
}

// Waits until the table has come to rest, however slowly it is being drawn.
async function rest(page) {
  let before, tries = 0;
  for (let now = ""; now !== before; tries += 1) {
    assert.ok(tries < 40, "The table never comes to rest");
    before = now;
    await page.waitForTimeout(1200);
    // Freeze decorative CSS snowfall only while comparing the WebGL frames.
    now = (await collection(page).screenshot({ animations: "disabled" })).toString("base64");
  }
}

// Where the front card stands, and how wide it is.
async function front(page) {
  const { x, y, width, height } = await place(page).boundingBox();
  return { x: x + width / 2, y: y + height / 2, width };
}

// A finger on the front card, moved this far across and down.
async function swipe(page, across, down) {
  const { x, y } = await front(page), touch = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => touch.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", { x, y });
  for (let step = 1; step <= 10; step += 1) {
    await send("touchMove", { x: x + (across * step) / 10, y: y + (down * step) / 10 });
    await page.waitForTimeout(16);
  }
  await send("touchEnd");
  await touch.detach();
}

// Read the actual card, including pixels drawn by WebGL. A CSS class alone can't tell us which enamel was painted.
async function rubyShare(page) {
  const pixels = await sharp(await place(page).screenshot()).resize(32, 44).removeAlpha().raw().toBuffer();
  let red = 0;
  for (let i = 0; i < pixels.length; i += 3) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    if (r > 65 && r > g * 1.8 && r > b * 1.4) red += 1;
  }
  return red / (pixels.length / 3);
}

for (const live of [false, true]) test(`Christmas puts ruby on the ${live ? "live" : "fallback"} deck and Classic takes it off`, async (t) => {
  const options = { ...phone, viewport: { width: 390, height: 844 }, look: "christmas", reducedMotion: "reduce" };
  const page = live ? await openTable(t, options) : await open(t, "/", { ...options, before: noGraphics });
  if (!page) return;
  const region = collection(page);
  const image = region.locator("picture:last-child img");
  await image.evaluate((img) => img.decode());
  assert.match(await image.evaluate((img) => img.currentSrc), /\/table\/christmas\/narrow\/flowforge\.avif$/);
  assert.equal(await region.locator('img[src*="bow"], img[src*="ribbon"]').count(), 0);
  assert.equal(await region.locator("[data-crystal]").getAttribute("data-crystal"), live ? "table" : "picture");
  if (live) await rest(page);
  assert.ok(await rubyShare(page) > .35, "the card is ruby red");
  await next(page).click();
  await shows(page, names[1]);
  if (live) await rest(page);
  else await picture(page, projects[1].slug).waitFor();
  assert.ok(await rubyShare(page) > .35, "the next card is ruby too");
  await page.getByRole("button", { name: /^Seasonal editions,/ }).click();
  await page.locator('[data-option="classic"]').click();
  await shows(page, names[1]);
  if (live) await rest(page);
  else await image.evaluate((img) => img.decode());
  assert.ok(await rubyShare(page) < .02, "Classic has its own green enamel");
  assert.equal(await region.getAttribute("data-view"), live ? "table" : "picture");
  assert.deepEqual(page.errors, []);
});

test("the table turns by button, by dragging and by picking a card, and the front card opens its project", async (t) => {
  const page = await openTable(t, { viewport: { width: 700, height: 760 } });
  if (!page) return;
  await shows(page, names[0]);
  await next(page).click();
  await shows(page, names[1]);
  await previous(page).click();
  await previous(page).click();
  await shows(page, names.at(-1));
  await next(page).click();
  await shows(page, names[0]);

  await rest(page);
  const { x, y, width } = await front(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - width * 0.95, y + 4, { steps: 6 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await shows(page, names[1]);
  assert.equal(page.url(), `${url}/`, "A drag must not open a project");

  await rest(page);
  await page.mouse.click(x - width * 0.95, y);
  await shows(page, names[0]);
  assert.equal(page.url(), `${url}/`, "Picking a side card brings it forward");

  await rest(page);
  await page.mouse.click(x, y);
  await page.waitForURL(`**/projects/${projects[0].slug}`);
  await page.goBack();
  await shows(page, names[0]);
  assert.deepEqual(page.errors, []);
});

test("on a phone, a swipe across turns the table and a swipe up scrolls the page", async (t) => {
  const page = await openTable(t, phone);
  if (!page) return;
  await place(page).scrollIntoViewIfNeeded();
  const { width } = await front(page);

  await rest(page);
  await swipe(page, width * -0.9, 6);
  await caption(page).filter({ hasNotText: names[0] }).waitFor();
  const turned = await caption(page).innerText();
  await rest(page);

  const before = await page.evaluate(() => window.scrollY);
  await swipe(page, 6, -180);
  await page.waitForFunction((from) => window.scrollY > from + 60, before);
  assert.equal(await caption(page).innerText(), turned, "Scrolling must not turn the table");
  assert.equal(page.url(), `${url}/`);
  assert.deepEqual(page.errors, []);
});

test("the table comes back after the phone takes the graphics away, and can still be dragged with less motion", async (t) => {
  const page = await openTable(t, { ...phone, reducedMotion: "reduce" });
  if (!page) return;
  const view = (name) => collection(page).and(page.locator(`[data-view=${name}]`)).waitFor();
  await page.evaluate(() => {
    window.graphics = document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context");
    window.graphics.loseContext();
  });
  await view("picture");
  await page.evaluate(() => window.graphics.restoreContext());
  await view("table");

  const { x, y, width } = await front(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - width * 0.9, y + 4, { steps: 6 });
  await page.mouse.up();
  await shows(page, names[1]);
  assert.deepEqual(page.errors, []);
});

test("without 3D graphics the picture can be swiped too, by finger and by mouse", async (t) => {
  const page = await open(t, "/", { ...phone, before: noGraphics });
  await place(page).scrollIntoViewIfNeeded();
  await swipe(page, -120, 8);
  await shows(page, names[1]);
  await swipe(page, 120, -8);
  await shows(page, names[0]);
  const before = await page.evaluate(() => window.scrollY);
  await swipe(page, 10, -160);
  await page.waitForFunction((from) => window.scrollY > from + 60, before);
  await shows(page, names[0]);

  await place(page).scrollIntoViewIfNeeded();
  const { x, y } = await front(page);
  await page.mouse.move(x + 40, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y + 3, { steps: 5 });
  await page.mouse.up();
  await shows(page, names[1]);
  assert.equal(page.url(), `${url}/`, "A swipe must not open a project");
  await page.mouse.click(x, y);
  await page.waitForURL(`**/projects/${projects[1].slug}`);
  assert.deepEqual(page.errors, []);
});

test("without 3D graphics there is a picture of the table, and everything still works", async (t) => {
  const page = await open(t, "/", { before: noGraphics });
  await page.waitForTimeout(1200);
  assert.equal(await collection(page).getAttribute("data-view"), "picture");
  for (const { name, slug } of projects) {
    await shows(page, name);
    const shown = picture(page, slug);
    await shown.waitFor();
    assert.ok(await shown.evaluate((image) => image.complete && image.naturalWidth > 0), name);
    await next(page).press("Enter");
  }
  await shows(page, names[0]);
  const { x, y, width } = await front(page);
  await page.mouse.click(x + width, y);
  await shows(page, names[1]);
  await page.mouse.click(x - width, y);
  await shows(page, names[0]);
  await page.mouse.click(x, y);
  await page.waitForURL(`**/projects/${projects[0].slug}`);
  assert.deepEqual(page.errors, []);
});

test("without JavaScript the picture of the table is there and no dead buttons are", async (t) => {
  for (const [viewport, folder] of [[{ width: 1200, height: 800 }, "wide"], [{ width: 390, height: 844 }, "narrow"]]) {
    const page = await open(t, "/", { javaScriptEnabled: false, viewport });
    await shows(page, names[0]);
    const { slug } = projects[0];
    assert.ok(await picture(page, slug).isVisible());
    assert.ok((await picture(page, slug).evaluate((image) => image.currentSrc)).endsWith(`/table/${folder}/${slug}.avif`));
    assert.equal(await page.locator("main button:visible").count(), 0);
  }
});

test("nothing below the cards moves when another one is chosen", async (t) => {
  for (const width of [320, 390, 480, 768, 1000, 1440]) {
    const page = await open(t, "/", { before: noGraphics, viewport: { width, height: 800 }, reducedMotion: "reduce" });
    const top = () => page.locator("#work").evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    const start = await top();
    for (const name of names) {
      await shows(page, name);
      assert.equal(await top(), start, `${name} at ${width}px`);
      await next(page).click();
    }
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, "Something still moves");
  }
});
