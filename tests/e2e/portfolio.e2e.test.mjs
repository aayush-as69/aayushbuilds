import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { projects } from "../../data/projects.js";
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

  await page.goto(BASE_URL);
  assert.match(await page.locator("h1").innerText(), /Aayush Singh/);
  assert.equal(await page.locator("#projects article").count(), 3);
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to main content");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "main");

  const editions = page.getByRole("group", { name: "Choose a project edition" });
  for (const name of ["BrandGuard", "Handover", "FlowForge"]) {
    const button = editions.getByRole("button", { name, exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    const study = page.getByRole("link", { name: `Read the ${name} case study` });
    assert.equal(await study.getAttribute("href"), `/projects/${name.toLowerCase()}`);
  }
  assert.deepEqual((await page.locator("#projects article h3").allTextContents()).map((name) => name.trim()), ["BrandGuard", "Handover", "FlowForge"]);

  await page.getByRole("link", { name: "Explore my work" }).click();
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

test("archive, every case-study URL, pagination, metadata, and missing routes", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.goto(BASE_URL);
  await page.getByRole("link", { name: "View all projects" }).click();
  await page.waitForURL("**/projects");
  assert.equal(await page.locator(".archive-row").count(), projects.length);

  for (const project of projects) {
    const response = await page.goto(`${BASE_URL}/projects/${project.slug}`);
    assert.equal(response.status(), 200, project.slug);
    assert.equal(await page.locator("h1").innerText(), project.name);
    assert.equal(await page.getByRole("link", { name: `${project.name} on GitHub` }).getAttribute("href"), project.github);
    if (project.liveDemo) {
      assert.equal(await page.getByRole("link", { name: `${project.name} live demo` }).getAttribute("href"), project.liveDemo);
    }
    assert.ok(await page.locator("#results").isVisible(), project.slug);
    await page.locator(".case-figure img").evaluate((image) => image.decode());
  }

  await page.getByRole("link", { name: /Next project/ }).click();
  await page.waitForURL("**/projects/handover");
  await page.getByRole("link", { name: "All projects" }).click();
  await page.waitForURL("**/projects");

  const sitemap = await page.request.get(`${BASE_URL}/sitemap.xml`);
  assert.match(await sitemap.text(), /\/projects<\/loc>/);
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
      assert.ok(await page.getByRole("navigation", { name: "Main navigation" }).isVisible());
    }
  }
  await page.goto(BASE_URL);
  const duration = await page.locator(".project-preview img").first().evaluate((image) => getComputedStyle(image).transitionDuration);
  assert.equal(duration, "0s");
});

test("axe scans on homepage, archive, case study, résumé, and 404 in both themes", async (t) => {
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
