import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { evidence, rawUrl } from "../../data/evidence.js";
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

// Opens a page and waits until React has taken over, so the first click or drag isn't lost.
async function open(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.greeted);
}

// Sections whose content is wider than they are, including parts not on screen yet.
function tooWide(page) {
  return page.locator("main section, main article, main [aria-label^=Try]").evaluateAll((elements) => elements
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
    const link = page.getByRole("link", { name: `Read case study for ${project.name}` });
    assert.equal(await link.getAttribute("href"), `/projects/${project.slug}`);
    await next.press("Enter");
  }
  assert.equal(await page.getByRole("button", { name: projects[0].name, exact: true }).getAttribute("aria-pressed"), "true");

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

test("each homepage tool answers its question", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await open(page, BASE_URL);
  const answer = (slug) => page.locator(`#${slug} [role=status] p`).first();
  const slide = (label, value) => page.getByRole("slider", { name: label }).fill(String(value));

  assert.equal(await answer("flowforge").innerText(), "Nobody had to.");
  await slide("Order value", 50);
  assert.equal(await answer("flowforge").innerText(), "An approver, after a review.");
  await page.getByRole("checkbox", { name: "The vendor is on the approved list" }).uncheck();
  assert.equal(await answer("flowforge").innerText(), "A manager made that call.");
  await slide("Order value", 100);
  assert.equal(await answer("flowforge").innerText(), "An admin made that call.");

  assert.equal(await answer("annsetu").innerText(), "To Asha, Roshni and Gyan Jyoti.");
  await page.getByRole("radio", { name: "Has meat" }).check();
  assert.equal(await answer("annsetu").innerText(), "To Gyan Jyoti.");
  await page.getByRole("button", { name: "Let the night go by" }).click();
  await page.getByRole("button", { name: "Start the night again" }).waitFor({ timeout: 15000 });
  assert.equal(await answer("annsetu").innerText(), "Nowhere, safely.");
  await slide("Time now", 1200);
  assert.equal(await answer("annsetu").innerText(), "To Gyan Jyoti.");

  assert.equal(await answer("handover").innerText(), "Straight from the meeting notes.");
  await page.getByRole("button", { name: "Change the number" }).click();
  assert.equal(await answer("handover").innerText(), "The notes, but they don’t quite say that.");
  await page.getByRole("button", { name: "Invent a quote" }).click();
  assert.equal(await answer("handover").innerText(), "Nobody can show you.");

  assert.equal(await answer("briefready").innerText(), "Two things for certain.");
  await page.getByRole("textbox", { name: "A client’s message" }).fill("We need a logo by 1 June 2027. The budget is $500.");
  assert.equal(await answer("briefready").innerText(), "Three things for certain.");
  assert.equal(await page.locator("#briefready ol li").count(), 1);

  const codes = async () => (await answer("brandguard").innerText()).replace(/\u2060/g, "");
  assert.equal(await codes(), "G-01, G-03, G-04 and G-06.");
  for (const fix of ["Change to “Hello”", "Change to “affordable”", "Change to Crema"]) {
    await page.getByRole("button", { name: fix }).click();
  }
  assert.equal(await codes(), "G-04.");
  await page.getByRole("textbox", { name: "Advert copy" }).fill("Hello, try our affordable blend.");
  assert.equal(await codes(), "None that it can find.");

  await page.setViewportSize({ width: 320, height: 800 });
  for (const name of ["A client’s message", "Advert copy", "The claim", "The quote behind it"]) {
    await page.getByRole("textbox", { name }).fill("verylongword".repeat(16));
  }
  assert.deepEqual(await tooWide(page), []);
});

test("evidence check reads the sources and reports what it cannot find", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  const broken = evidence[0];
  await page.route("https://raw.githubusercontent.com/**", (route) => {
    const url = route.request().url();
    const quotes = evidence.filter((item) => item !== broken && rawUrl(item) === url).sort((a, b) => a.line - b.line);
    const lines = [];
    for (const { quote, line } of quotes) lines[line - 1] = quote;
    route.fulfill({ body: Array.from(lines, (line) => line ?? "").join("\n"), headers: { "access-control-allow-origin": "*" } });
  });
  await open(page, `${BASE_URL}/evidence`);
  assert.equal(await page.locator("main li q").count(), evidence.length);
  await page.getByRole("button", { name: "Check every quote now" }).click();
  await page.getByText(`${evidence.length - 1} of ${evidence.length} quotes found.`).waitFor();
  assert.equal(await page.getByText("Not found", { exact: true }).count(), 1);
  assert.equal(await page.getByText(`✓ Found on line ${evidence[1].line}`).count(), evidence.filter(({ line }) => line === evidence[1].line).length);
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
  await page.waitForURL(`**/projects/${projects[0].slug}`);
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
    for (const route of ["/", "/projects", "/projects/voiceops", "/evidence", "/resume"]) {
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

test("axe scans on homepage, archive, case study, résumé, and 404 in both themes", async (t) => {
  const page = await browser.newPage();
  t.after(() => page.close());
  for (const theme of ["light", "dark"]) {
    for (const route of ["/", "/projects", "/projects/handover", "/evidence", "/resume", "/unknown-page"]) {
      await page.goto(`${BASE_URL}${route}`);
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      assert.deepEqual(await runAxe(page), [], `${theme}: ${route}`);
    }
  }
});
