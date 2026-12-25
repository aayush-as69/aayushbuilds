import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { projects } from "../../data/projects.js";
import { questions } from "../../data/questions.js";
import { launchBrowser } from "../../scripts/launch-browser.mjs";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core"), "utf8");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = 3196;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const phone = { viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true };

let server;
let browser;

test.before(async () => {
  server = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT), "-H", "127.0.0.1"],
    { cwd: ROOT, stdio: "ignore" }
  );
  const deadline = Date.now() + 25000;
  while (!(await fetch(BASE_URL).then((response) => response.ok, () => false))) {
    if (Date.now() > deadline) throw new Error("Next server failed to start in time");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  browser = await launchBrowser();
});

test.after(async () => {
  await browser?.close();
  server?.kill("SIGTERM");
});

async function openDeck(t, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  t.after(() => context.close());
  const page = await context.newPage();
  const problems = [];
  const artwork = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("request", (request) => {
    if (request.url().includes("/cards/")) artwork.push(path.basename(request.url(), ".webp"));
  });
  await page.goto(BASE_URL);
  const deck = page.getByRole("region", { name: "Project card collection" });
  const cards = deck.getByRole("group", { name: "Project cards" });
  await cards.scrollIntoViewIfNeeded();
  await cards.and(page.locator("[data-deal=done]")).waitFor();
  return { context, page, deck, cards, front: deck.getByRole("button", { pressed: true }), problems, artwork };
}

// The front card's name, once every card has stopped moving.
async function settled({ cards, front }) {
  await cards.evaluate(async (stage) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    await Promise.allSettled(stage.getAnimations({ subtree: true }).map((animation) => animation.finished));
  });
  const transform = await front.evaluate((card) => getComputedStyle(card).transform);
  assert.equal(transform, "matrix(1, 0, 0, 1, 0, 0)", "The front card is not back in the middle");
  return front.locator("span[class*=title]").textContent();
}

const middle = async (card) => {
  const box = await card.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
};

async function mouseDrag({ page, front }, distance, { steps = 10, wait = 0 } = {}) {
  const { x, y } = await middle(front);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + distance, y + 4, { steps });
  if (wait) await page.waitForTimeout(wait);
  return async () => page.mouse.up();
}

async function swipe({ context, page, front }, dx, dy) {
  const { x, y } = await middle(front);
  const touch = await context.newCDPSession(page);
  const send = (type, ...touchPoints) => touch.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", { x, y });
  for (let step = 1; step <= 10; step += 1) {
    await send("touchMove", { x: x + (dx * step) / 10, y: y + (dy * step) / 10 });
    await page.waitForTimeout(12);
  }
  await send("touchEnd");
}

const [first, second, third] = projects.map(({ name }) => name);
const last = projects.at(-1).name;

test("a fan of real buttons that only fetches the cards it needs", async (t) => {
  const wide = await openDeck(t);
  assert.equal(await wide.cards.getByRole("button").count(), 5);
  assert.equal(await wide.front.count(), 1);
  assert.ok(await wide.deck.getByRole("button", { name: first, exact: true, pressed: true }).isVisible());
  await wide.page.waitForLoadState("networkidle");
  assert.equal(new Set(wide.artwork).size, 7, `Five cards and one more each side, got ${wide.artwork}`);

  const narrow = await openDeck(t, phone);
  assert.equal(await narrow.cards.getByRole("button").count(), 3);
  await narrow.page.waitForLoadState("networkidle");
  assert.equal(new Set(narrow.artwork).size, 5, `Three cards and one more each side, got ${narrow.artwork}`);
  assert.deepEqual([...wide.problems, ...narrow.problems], []);
});

test("dragging with a mouse follows the pointer, then turns by distance or speed", async (t) => {
  const deck = await openDeck(t);
  const { page, front, cards, problems } = deck;
  const announcements = await page.evaluateHandle(() => {
    const changes = [];
    new MutationObserver((records) => changes.push(...records))
      .observe(document.querySelector("#collection [aria-live]"), { childList: true, characterData: true, subtree: true });
    return changes;
  });
  const announced = () => announcements.evaluate((changes) => changes.splice(0).length);

  const start = await middle(front);
  let letGo = await mouseDrag(deck, -90, { wait: 120 });
  const held = await middle(front);
  assert.ok(Math.abs(held.x - start.x + 90) < 6, `The card moved ${held.x - start.x}px for a 90px pull`);
  assert.equal(await announced(), 0, "The live region changed during a drag");
  await letGo();
  assert.equal(await settled(deck), second);
  assert.ok(await announced() > 0, "The new project was not announced");

  letGo = await mouseDrag(deck, 90, { wait: 120 });
  await letGo();
  assert.equal(await settled(deck), first, "A pull to the right brings the previous card back");

  letGo = await mouseDrag(deck, -30, { wait: 200 });
  await letGo();
  assert.equal(await settled(deck), first, "A short, slow pull puts the same card back");

  letGo = await mouseDrag(deck, -32, { steps: 2 });
  await letGo();
  assert.equal(await settled(deck), second, "A quick flick turns the card");

  assert.equal(page.url(), `${BASE_URL}/`, "A drag must not open a project");
  assert.equal(await cards.getAttribute("data-held"), null);
  await deck.deck.getByRole("button", { name: "Next project" }).click();
  assert.equal(await settled(deck), third, "The pointer is free again after a drag");
  assert.deepEqual(problems, []);
});

test("letting go of the mouse outside the deck doesn't turn a card later", async (t) => {
  const deck = await openDeck(t);
  const { x, y } = await middle(deck.front);
  const stage = await deck.cards.boundingBox();
  await deck.page.mouse.move(x, y);
  await deck.page.mouse.down();
  const below = stage.y + stage.height + 60;
  await deck.page.mouse.move(x, below, { steps: 6 });
  await deck.page.mouse.up();
  await deck.page.mouse.move(x - 130, below);
  await deck.page.mouse.move(x - 130, y, { steps: 6 });
  assert.equal(await settled(deck), first);
  const letGo = await mouseDrag(deck, -90, { wait: 120 });
  await letGo();
  assert.equal(await settled(deck), second, "Dragging still works afterwards");
});

test("a card at the side comes to the front when clicked", async (t) => {
  const deck = await openDeck(t);
  const { x, y, width } = await middle(deck.front);
  await deck.page.mouse.click(x - width * 0.6, y);
  assert.equal(await settled(deck), last);
  await deck.cards.getByRole("button", { name: first, exact: true }).press("Enter");
  assert.equal(await settled(deck), first);
});

test("the front card opens its case study, and going back finds the deck where it was", async (t) => {
  const deck = await openDeck(t);
  await deck.deck.getByRole("button", { name: "Next project" }).click();
  assert.equal(await settled(deck), second);
  const { x, y } = await middle(deck.front);
  await deck.page.mouse.click(x, y);
  await deck.page.waitForURL(`**/projects/${projects[1].slug}`);
  await deck.page.goBack();
  assert.ok(await deck.deck.getByRole("button", { name: second, exact: true, pressed: true }).isVisible());
});

test("on a phone, swipes turn the deck and vertical swipes still scroll the page", async (t) => {
  const deck = await openDeck(t, phone);
  const { page, cards } = deck;
  const scroll = () => page.evaluate(() => window.scrollY);

  await swipe(deck, -110, 8);
  assert.equal(await settled(deck), second);
  await swipe(deck, 110, 8);
  assert.equal(await settled(deck), first);

  const before = await scroll();
  await swipe(deck, 10, -160);
  assert.equal(await settled(deck), first);
  assert.ok(await scroll() > before + 60, "The page did not scroll");
  assert.equal(await cards.getAttribute("data-held"), null);
  assert.equal(page.url(), `${BASE_URL}/`);
  assert.deepEqual(deck.problems, []);
});

test("projects with a tool on the page link to it", async (t) => {
  const { page, deck } = await openDeck(t);
  const tools = questions.map(({ slug }) => slug);
  for (const { slug, name } of projects) {
    assert.ok(await deck.getByRole("button", { name, exact: true, pressed: true }).isVisible());
    const link = deck.getByRole("link", { name: "Try it" });
    assert.equal(await link.count(), tools.includes(slug) ? 1 : 0, slug);
    if (tools.includes(slug)) {
      assert.equal(await link.getAttribute("href"), `#${slug}`);
      assert.equal(await page.locator(`#${slug}`).count(), 1, `Nothing on the page has the id ${slug}`);
    }
    await deck.getByRole("button", { name: "Next project" }).press("Enter");
  }
});

test("works without JavaScript, and holds still when motion is reduced", async (t) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, javaScriptEnabled: false });
  t.after(() => context.close());
  const plain = await context.newPage();
  await plain.goto(BASE_URL);
  await plain.waitForTimeout(900);
  const places = [];
  for (const card of await plain.locator("#collection [role=group] button").all()) places.push(Math.round((await middle(card)).x));
  assert.equal(new Set(places).size, 5, `The cards are not fanned out: ${places}`);
  assert.ok(await plain.getByRole("link", { name: `Read case study for ${first}` }).isVisible());

  const deck = await openDeck(t, { reducedMotion: "reduce" });
  const moving = () => deck.cards.evaluate((stage) => stage.getAnimations({ subtree: true }).length);
  assert.equal(await deck.front.evaluate((card) => getComputedStyle(card).transitionDuration), "0s");
  await deck.cards.evaluate((stage) => { stage.dataset.deal = "dealing"; });
  assert.equal(await moving(), 0, "The cards are still dealt out");
  await deck.deck.getByRole("button", { name: "Next project" }).click();
  assert.equal(await moving(), 0, "The cards still slide");
  assert.equal(await settled(deck), second);
});

test("no sideways scrolling while a card is held, and no accessibility problems", async (t) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const deck = await openDeck(t, { viewport: { width, height: 900 } });
    const letGo = await mouseDrag(deck, 150);
    assert.ok(await deck.page.evaluate(() => document.documentElement.scrollWidth) <= width, `Overflows at ${width}px`);
    await letGo();
    assert.equal(await settled(deck), last);
    await deck.page.addScriptTag({ content: axeSource });
    for (const theme of ["light", "dark"]) {
      await deck.page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      const violations = await deck.page.evaluate(async () => (await window.axe.run("#collection", {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      })).violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]));
      assert.deepEqual(violations, [], `${theme} at ${width}px`);
    }
  }
});

test("every page shares a picture of its card, small enough for WhatsApp", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  const content = (property) => page.locator(`meta[property="${property}"]`).getAttribute("content");
  const seen = new Set();
  for (const route of ["/", "/evidence", ...projects.map(({ slug }) => `/projects/${slug}`)]) {
    await page.goto(`${BASE_URL}${route}`);
    assert.match(await content("og:image:alt"), /Aayush Singh/, route);
    const { pathname, search } = new URL(await content("og:image"));
    const response = await page.request.get(`${BASE_URL}${pathname}${search}`);
    assert.equal(response.status(), 200, route);
    assert.equal(response.headers()["content-type"], "image/png");
    const image = await response.body();
    assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630], route);
    assert.ok(image.length < 600_000, `The picture for ${route} is ${image.length} bytes`);
    seen.add(image.toString("base64"));
  }
  assert.equal(seen.size, projects.length + 2, "Two pages share the same picture");

  await page.goto(BASE_URL);
  const icon = await page.request.get(`${BASE_URL}${await page.locator("link[rel=apple-touch-icon]").getAttribute("href")}`);
  assert.equal(icon.headers()["content-type"], "image/png");
});

test("a missing page shows the star card and a way back", async (t) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  t.after(() => page.close());
  const response = await page.goto(`${BASE_URL}/no-such-page`);
  assert.equal(response.status(), 404);
  assert.equal(await page.locator("h1").innerText(), "Page not found");
  assert.match(await page.title(), /^Page not found/);
  await page.locator("img[src='/cards/star.webp']").evaluate((image) => image.decode());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 320);
  assert.equal(await page.getByRole("link", { name: "Go to the homepage" }).getAttribute("href"), "/");
  await page.getByRole("link", { name: "See all projects" }).click();
  await page.waitForURL("**/projects");
});
