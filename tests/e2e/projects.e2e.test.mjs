import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { technologies, technologiesIn } from "../../components/projects/technologies.js";
import { featured, projects } from "../../data/projects.js";
import { launchBrowser } from "../../scripts/launch-browser.mjs";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core"), "utf8");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = 3197;
const BASE_URL = `http://127.0.0.1:${PORT}`;

let server;
let browser;

async function open(t, route, options) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, ...options });
  t.after(() => page.close());
  page.errors = [];
  page.on("pageerror", (error) => page.errors.push(error.message));
  await page.goto(`${BASE_URL}${route}`);
  // Wait until React has taken over the page, so the first click or key press isn't lost.
  if (options?.javaScriptEnabled !== false) await page.waitForFunction(() => Object.keys(document.querySelector("main")).some((key) => key.startsWith("__react")));
  return page;
}

async function violations(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const results = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    return results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }));
  });
}

const rows = (page) => page.locator(".archive-row:visible");
const names = (page) => rows(page).locator("h2, h3").allInnerTexts();
const gallery = (page) => page.getByRole("region", { name: "Landing pages" });
const motion = (page) => gallery(page).locator("ul").evaluateAll((tracks) => tracks.map((track) => {
  const [drift] = track.getAnimations();
  return { state: drift?.playState, y: new DOMMatrix(getComputedStyle(track).transform).m42 };
}));

test.before(async () => {
  server = spawn(process.execPath, [path.join(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT), "-H", "127.0.0.1"], { cwd: ROOT, stdio: "pipe" });
  const start = Date.now();
  while (!(await fetch(BASE_URL).then(({ ok }) => ok, () => false))) {
    if (Date.now() - start > 25000) throw new Error("Next server failed to start in time");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  browser = await launchBrowser();
});

test.after(async () => {
  await browser?.close();
  server?.kill("SIGTERM");
});

test("every project page says what it is, how it works and where to see it", async (t) => {
  const page = await open(t, "/projects");
  for (const [index, { slug, name, about, problem, steps, learned, now, context, github, liveDemo }] of projects.entries()) {
    await page.goto(`${BASE_URL}/projects/${slug}`);
    const main = page.locator("main");
    assert.equal(await page.locator("h1").innerText(), name);
    for (const text of [about, problem, learned, now, context]) assert.ok(await main.getByText(text, { exact: true }).isVisible(), `${slug}: ${text}`);
    assert.deepEqual(await main.locator("ol h3").allInnerTexts(), steps.map(({ title }) => title), slug);
    assert.equal(await main.getByRole("link", { name: `${name} on GitHub` }).getAttribute("href"), github);
    const demo = main.getByRole("link", { name: `${name} live demo` });
    assert.equal(await demo.count(), liveDemo ? 1 : 0, slug);
    if (liveDemo) assert.equal(await demo.getAttribute("href"), liveDemo);

    const around = await page.getByRole("navigation", { name: "More projects" }).getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    assert.deepEqual(around, [projects.at(index - 1), projects[(index + 1) % projects.length]].map((project) => `/projects/${project.slug}`));
  }
  assert.deepEqual(page.errors, []);
});

test("headings never skip a level on either page", async (t) => {
  const page = await open(t, "/projects");
  for (const route of ["/projects", ...projects.map(({ slug }) => `/projects/${slug}`)]) {
    await page.goto(`${BASE_URL}${route}`);
    const levels = await page.locator("main :is(h1, h2, h3, h4)").evaluateAll((headings) => headings.map(({ tagName }) => Number(tagName[1])));
    assert.equal(levels.filter((level) => level === 1).length, 1, route);
    levels.reduce((previous, level) => { assert.ok(level <= previous + 1, `${route}: h${previous} then h${level}`); return level; }, 0);
  }
});

test("the gallery drifts both ways and holds still on hover, on Pause and off screen", async (t) => {
  const page = await open(t, "/projects");
  const before = await motion(page);
  await page.waitForTimeout(600);
  const after = await motion(page);
  assert.ok(after[0].y < before[0].y, "the first column should move up");
  assert.ok(after[1].y > before[1].y, "the second column should move down");

  const { x, y } = await gallery(page).locator("ul").first().boundingBox();
  const states = async () => [...new Set((await motion(page)).map(({ state }) => state))].join();
  await page.mouse.move(x + 60, Math.max(y, 0) + 260);
  await page.waitForTimeout(100);
  assert.equal(await states(), "paused");
  await page.mouse.move(5, 5);
  await page.waitForTimeout(100);
  assert.equal(await states(), "running");

  await page.getByRole("button", { name: "Pause" }).press("Enter");
  assert.equal(await states(), "paused");
  await page.getByRole("button", { name: "Play", exact: true }).press("Enter");
  assert.equal(await states(), "running");

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(200);
  assert.equal(await states(), "paused");
});

test("Tab visits each landing page once and brings it into view", async (t) => {
  const page = await open(t, "/projects");
  await page.getByRole("button", { name: /Switch to/ }).focus();
  const visited = [];
  for (let step = 0; step < projects.length; step += 1) {
    await page.keyboard.press("Tab");
    visited.push(await page.evaluate(() => {
      const card = document.activeElement;
      const [inner, outer] = [card, card.closest("ul").parentElement].map((element) => element.getBoundingClientRect());
      return { href: card.getAttribute("href"), inView: inner.top >= outer.top && inner.bottom <= outer.bottom, copy: Boolean(card.closest("[aria-hidden]")) };
    }));
  }
  assert.deepEqual(visited.map(({ href }) => href).sort(), projects.map(({ slug }) => `/projects/${slug}`).sort());
  for (const { href, inView, copy } of visited) assert.ok(inView && !copy, href);
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Pause");
});

test("reduced motion shows every landing page once and nothing moves", async (t) => {
  for (const width of [360, 1280]) {
    const page = await open(t, "/projects", { reducedMotion: "reduce", viewport: { width, height: 800 } });
    assert.equal(await gallery(page).locator("li:visible").count(), projects.length);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    assert.equal(await page.getByRole("button", { name: "Pause" }).isVisible(), false);
  }
});

test("the technology filter follows the address, Back and the menu", async (t) => {
  const page = await open(t, "/projects?with=FastAPI");
  const count = page.getByRole("status");
  const using = (name) => projects.filter((project) => technologiesIn(project).includes(name)).map((project) => project.name);

  await count.filter({ hasText: "projects use FastAPI" }).waitFor();
  assert.deepEqual(await names(page), using("FastAPI"));
  assert.equal(await rows(page).locator("mark").count(), using("FastAPI").length);
  assert.equal(await page.getByRole("button", { name: /^FastAPI/ }).getAttribute("aria-pressed"), "true");

  await page.getByRole("button", { name: /^Flask/ }).click();
  await count.filter({ hasText: `${using("Flask").length} of ${projects.length} projects use Flask` }).waitFor();
  assert.equal(new URL(page.url()).search, "?with=Flask");
  assert.deepEqual(await names(page), using("Flask"));

  await rows(page).getByRole("link", { name: "BriefReady", exact: true }).click();
  await page.waitForURL("**/projects/briefready");
  await page.goBack();
  await count.filter({ hasText: "use Flask" }).waitFor();

  await page.getByRole("link", { name: "Work", exact: true }).click();
  await count.filter({ hasText: `All ${projects.length} projects` }).waitFor();
  assert.equal(await rows(page).count(), projects.length);

  for (const [query, expected] of [["next.js", using("Next.js")], ["MongoDB", using("MongoDB")], ["nonsense", projects.map(({ name }) => name)]]) {
    await page.goto(`${BASE_URL}/projects?with=${query}`);
    await page.waitForFunction((length) => document.querySelectorAll(".archive-row:not([hidden])").length === length, expected.length);
    assert.deepEqual(await names(page), expected, query);
  }
  assert.deepEqual(page.errors, []);
});

test("filter buttons cover each technology used twice or more", async (t) => {
  const page = await open(t, "/projects");
  const buttons = await page.getByRole("group", { name: "Show projects that use" }).getByRole("button").allInnerTexts();
  assert.deepEqual(buttons, ["Anything", ...technologies.filter(({ count }) => count > 1).map(({ name, count }) => `${name} ${count}`)]);
});

test("without JavaScript the full list is there and no dead controls are", async (t) => {
  const page = await open(t, "/projects?with=FastAPI", { javaScriptEnabled: false });
  assert.equal(await rows(page).count(), projects.length);
  assert.equal(await gallery(page).locator("li:visible").count(), projects.length);
  assert.equal(await page.locator("main button:visible").count(), 0);
});

test("no sideways scrolling from 320 to 1440px", async (t) => {
  const page = await open(t, "/projects");
  for (const route of ["/projects?with=PostgreSQL", ...projects.map(({ slug }) => `/projects/${slug}`)]) {
    await page.goto(`${BASE_URL}${route}`);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 768, 1100, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(wide <= width, `${route} is ${wide}px wide at ${width}px`);
    }
  }
});

test("axe finds nothing on the project pages or a filtered list, in both themes", async (t) => {
  const page = await open(t, "/projects", { reducedMotion: "reduce" });
  for (const theme of ["light", "dark"]) {
    for (const route of ["/projects?with=Python", ...featured.map(({ slug }) => `/projects/${slug}`), "/projects/meetloop"]) {
      await page.goto(`${BASE_URL}${route}`);
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      assert.deepEqual(await violations(page), [], `${theme}: ${route}`);
    }
  }
});
