import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { featured, projects } from "../../data/projects.js";
import { launchBrowser } from "../../scripts/launch-browser.mjs";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core"), "utf8");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = 3199;
const BASE_URL = `http://127.0.0.1:${PORT}`;

let server;
let browser;

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Next server failed to start in time");
}

// Opens a page and waits until React has taken over, so the first click or drag isn't lost.
async function open(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.greeted);
}

// Sections whose content is wider than they are, including parts not on screen yet.
// The card deck is left out because its side cards are meant to run past the edge.
function tooWide(page) {
  return page.locator("main section:not(#collection), main article").evaluateAll((elements) => elements
    .filter((element) => element.scrollWidth > element.clientWidth + 1)
    .map((element) => element.id || element.ariaLabel || element.className));
}

async function runAxe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const results = await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodes: v.nodes.map(({ target }) => target),
    }));
  });
}

test.before(async () => {
  server = spawn(
    process.execPath,
    [
      path.join(ROOT, "node_modules/next/dist/bin/next"),
      "start",
      "-p",
      String(PORT),
      "-H",
      "127.0.0.1",
    ],
    { cwd: ROOT, stdio: "pipe" }
  );
  await waitForServer(BASE_URL);
  browser = await launchBrowser();
});

test.after(async () => {
  await browser?.close();
  server?.kill("SIGTERM");
});

test("homepage keyboard navigation, contact links, and persisted themes", async (t) => {
  const context = await browser.newContext();
  t.after(() => context.close());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await open(page, BASE_URL);
  assert.match(await page.locator("h1").innerText(), /Aayush Singh/);

  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to main content");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "main");

  const next = page.getByRole("button", { name: "Next project" });
  for (const project of projects) {
    const card = page.getByRole("button", { name: project.name, exact: true });
    assert.equal(await card.getAttribute("aria-pressed"), "true");
    const link = page.locator("#collection").getByRole("link", { name: `Read more about ${project.name}` });
    assert.equal(await link.getAttribute("href"), `/projects/${project.slug}`);
    await next.press("Enter");
  }
  assert.equal(await page.getByRole("button", { name: projects[0].name, exact: true }).getAttribute("aria-pressed"), "true");

  await page.getByRole("link", { name: "See my projects" }).click();
  await page.waitForURL("**/#projects");
  await page.getByRole("link", { name: "Get in touch" }).click();
  await page.waitForURL("**/#contact");
  assert.match(await page.locator("#contact a").getAttribute("href"), /^mailto:/);

  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.deepEqual(errors, []);
});

test("the homepage describes each main project and links to it", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.goto(BASE_URL);
  const rows = page.locator("#projects li[id]");
  assert.equal(await rows.count(), featured.length);
  for (const [index, { slug, name, about, liveDemo }] of featured.entries()) {
    const row = rows.nth(index);
    assert.ok(await row.getByText(about).isVisible(), slug);
    assert.equal(await row.getByRole("link", { name, exact: true }).getAttribute("href"), `/projects/${slug}`);
    assert.equal(await row.getByRole("link", { name: `${name} live demo` }).getAttribute("href"), liveDemo);
  }
  await page.getByRole("link", { name: `All ${projects.length} projects` }).click();
  await page.waitForURL("**/projects");
});

test("the project list, moving between projects, page details and missing pages", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.goto(BASE_URL);
  await page.getByRole("link", { name: "View all projects" }).click();
  await page.waitForURL("**/projects");
  assert.equal(await page.locator(".archive-row").count(), projects.length);

  const last = projects.at(-1);
  await page.goto(`${BASE_URL}/projects/${last.slug}`);
  await page.locator(".project-preview img").evaluate((image) => image.decode());
  await page.getByRole("link", { name: /Next project/ }).click();
  await page.waitForURL(`**/projects/${projects[0].slug}`);
  await page.getByRole("link", { name: "All projects" }).click();
  await page.waitForURL("**/projects");

  const sitemap = await (await page.request.get(`${BASE_URL}/sitemap.xml`)).text();
  for (const { slug } of projects) assert.ok(sitemap.includes(`/projects/${slug}</loc>`), slug);
  const shareImage = await page.request.get(`${BASE_URL}/opengraph-image`);
  assert.equal(shareImage.status(), 200);
  assert.match(shareImage.headers()["content-type"], /image\/png/);

  const missing = await page.goto(`${BASE_URL}/projects/unknown-project`);
  assert.equal(missing.status(), 404);
  assert.equal(await page.locator("h1").innerText(), "Page not found");
});

test("résumé navigation, print action, and PDF download", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.goto(BASE_URL);
  await page.getByRole("link", { name: "Résumé", exact: true }).first().click();
  await page.waitForURL("**/resume");
  assert.equal(await page.locator("h1").innerText(), "Résumé");
  await page.evaluate(() => { window.print = () => { window.resumePrintRequested = true; }; });
  await page.getByRole("button", { name: "Print résumé" }).click();
  assert.equal(await page.evaluate(() => window.resumePrintRequested), true);
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download PDF" }).click();
  assert.equal((await download).suggestedFilename(), "Aayush-Singh-Resume.pdf");
  const response = await page.request.get(`${BASE_URL}/Aayush-Singh-Resume.pdf`);
  assert.equal((await response.body()).subarray(0, 5).toString(), "%PDF-");
});

test("six responsive widths and reduced motion", async (t) => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  t.after(() => page.close());
  for (const width of [320, 375, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/projects", "/projects/voiceops", "/resume"]) {
      await page.goto(`${BASE_URL}${route}`);
      await page.evaluate(() => document.fonts.ready);
      const bodyWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(bodyWidth <= width, `${route} overflows at ${width}px: ${bodyWidth}px`);
      assert.deepEqual(await tooWide(page), [], `${route} has wide content at ${width}px`);
      assert.ok(await page.getByRole("navigation", { name: "Main navigation" }).isVisible());
    }
  }
  await page.goto(BASE_URL);
  const duration = await page.locator("#collection button[aria-pressed=true]").evaluate((image) => getComputedStyle(image).transitionDuration);
  assert.equal(duration, "0s");
});

test("axe finds nothing on the homepage, project list, a project, the résumé or the 404 page, in both themes", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  for (const theme of ["light", "dark"]) {
    for (const route of ["/", "/projects", "/projects/handover", "/resume", "/unknown-page"]) {
      await page.goto(`${BASE_URL}${route}`);
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      assert.deepEqual(await runAxe(page), [], `${theme}: ${route}`);
    }
  }
});
