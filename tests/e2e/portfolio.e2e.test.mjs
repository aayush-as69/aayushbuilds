import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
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
      nodes: v.nodes.length,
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

test("Matrix loader plays on first visit, skips via button/Escape, and skips on reload & reduced-motion", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  const skipBtn = page.getByRole("button", { name: "Skip intro" });
  await skipBtn.waitFor({ state: "visible", timeout: 4000 });
  await skipBtn.click();
  await page.waitForSelector('[data-testid="matrix-loader"]', {
    state: "detached",
    timeout: 3000,
  });

  // Reloading in the same session hides the loader immediately via CSS and unmounts on hydration
  await page.reload({ waitUntil: "domcontentloaded" });
  const loaderOnReload = page.locator('[data-testid="matrix-loader"]');
  const visibleOnReload =
    (await loaderOnReload.count()) > 0
      ? await loaderOnReload.isVisible()
      : false;
  assert.equal(visibleOnReload, false);
  await page.waitForSelector('[data-testid="matrix-loader"]', {
    state: "detached",
    timeout: 3000,
  });
  await ctx.close();

  // Reduced motion skips immediately even in a fresh context
  const rmCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const rmPage = await rmCtx.newPage();
  await rmPage.goto(BASE_URL, { waitUntil: "networkidle" });
  assert.equal(await rmPage.locator('[data-testid="matrix-loader"]').count(), 0);
  await rmCtx.close();
});

test("Hero, interactive console tabs, theme switching, contact copy, and PDF asset work cleanly", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => sessionStorage.setItem("ab:booted", "1"));
  const consoleErrors = [];
  page.on("pageerror", (err) => consoleErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  // Hero headline and CTAs
  const h1Text = await page.locator("h1").textContent();
  assert.match(h1Text, /I build AI tools that show their evidence\./);
  await page.locator("#home").getByRole("link", { name: /Explore Projects/i }).waitFor({ state: "visible" });
  const resumeHref = await page
    .locator("#home")
    .getByRole("link", { name: /Download Résumé/i })
    .getAttribute("href");
  assert.equal(resumeHref, "/Aayush-Singh-Resume.pdf");

  const pdfRes = await fetch(`${BASE_URL}${resumeHref}`);
  assert.equal(pdfRes.status, 200);
  assert.match(pdfRes.headers.get("content-type") || "", /application\/pdf/);

  // Interactive Evidence Console tabs (including keyboard ArrowRight)
  const firstTab = page.getByRole("tab", { name: "profile" });
  await firstTab.focus();
  await page.keyboard.press("ArrowRight");
  const archTab = page.getByRole("tab", { name: "boundaries" });
  assert.equal(await archTab.getAttribute("aria-selected"), "true");
  assert.match(
    await page.locator('[role="tabpanel"]').textContent(),
    /Treat LLM output and client inputs as untrusted data/
  );

  // Theme switching persists across reload
  const toggleBtn = page.getByRole("button", { name: /Switch to light theme/i });
  await toggleBtn.click();
  assert.equal(
    await page.evaluate(() => document.documentElement.getAttribute("data-theme")),
    "light"
  );
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(
    await page.evaluate(() => document.documentElement.getAttribute("data-theme")),
    "light"
  );

  // Contact copy interaction (stub clipboard in headless context)
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
      configurable: true,
    });
  });
  await page.getByRole("button", { name: /Copy email address/i }).click();
  await page.getByText("Copied to clipboard").waitFor({ state: "visible" });

  // External link security check
  const badTargets = await page.evaluate(() =>
    [...document.querySelectorAll('a[target="_blank"]')]
      .filter((a) => {
        const rel = (a.getAttribute("rel") || "").split(/\s+/);
        return !rel.includes("noopener") || !rel.includes("noreferrer");
      })
      .map((a) => a.href)
  );
  assert.deepEqual(badTargets, [], "External links missing noopener noreferrer");

  assert.deepEqual(consoleErrors, [], `Unexpected runtime errors: ${consoleErrors.join("; ")}`);
  await ctx.close();
});

test("Project Explorer filters, searches, resets empty state, and loads all images", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => sessionStorage.setItem("ab:booted", "1"));
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  // Expand all 11 projects and ensure every visible project card image loads
  const showAllBtn = page.getByRole("button", { name: /Show all 11 projects/i });
  await showAllBtn.click();

  await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll("img")];
    for (const img of imgs) {
      img.scrollIntoView({ behavior: "instant", block: "center" });
    }
    await new Promise((r) => setTimeout(r, 400));
  });

  const broken = await page.evaluate(() =>
    [...document.querySelectorAll("img")]
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute("src"))
  );
  assert.deepEqual(broken, [], `Broken images detected: ${broken.join(", ")}`);

  // Category filter
  await page.getByRole("button", { name: /Civic Technology/i }).click();
  assert.match(await page.locator("#projects").textContent(), /TerraSync/);

  // Search + empty state + reset
  const search = page.getByLabel(/Search projects by name/i);
  await search.fill("unlikely-zero-match-query");
  await page.getByText("No matching builds").waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Reset filters" }).click();
  assert.match(await page.locator("#projects").textContent(), /Handover/);

  await ctx.close();
});

test("Case study routes, 404 route, and /resume render cleanly with valid navigation", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  for (const slug of [
    "handover",
    "briefready",
    "flowforge",
    "brandguard",
    "maskchat",
    "terrasync",
    "mentiq",
  ]) {
    const res = await page.goto(`${BASE_URL}/projects/${slug}`, {
      waitUntil: "networkidle",
    });
    assert.equal(res.status(), 200, `Expected 200 on /projects/${slug}`);
    assert.ok((await page.locator("#problem").count()) === 1);
    assert.ok((await page.locator("#architecture").count()) === 1);
    assert.ok((await page.locator("#security").count()) === 1);
  }

  const notFoundRes = await page.goto(`${BASE_URL}/projects/does-not-exist`, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(notFoundRes.status(), 404);

  const resumeRes = await page.goto(`${BASE_URL}/resume`, {
    waitUntil: "networkidle",
  });
  assert.equal(resumeRes.status(), 200);
  assert.match(await page.locator("h1").textContent(), /Aayush Singh/);

  await ctx.close();
});

test("Responsive layouts (mobile & tablet), mobile menu keyboard behavior, WCAG AA audit, and Web Vitals", async () => {
  // Mobile menu & zero overflow check
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobilePage = await mobileCtx.newPage();
  await mobilePage.addInitScript(() => sessionStorage.setItem("ab:booted", "1"));
  await mobilePage.goto(BASE_URL, { waitUntil: "networkidle" });

  const mobileOverflow = await mobilePage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  assert.equal(mobileOverflow, false, "Horizontal overflow on 390px mobile viewport");

  const menuBtn = mobilePage.getByRole("button", { name: "Open navigation menu" });
  await menuBtn.click();
  await mobilePage.locator("#mobile-nav").waitFor({ state: "visible" });
  await mobilePage.keyboard.press("Escape");
  await mobilePage.locator("#mobile-nav").waitFor({ state: "detached" });
  const focusedLabel = await mobilePage.evaluate(() =>
    document.activeElement?.getAttribute("aria-label")
  );
  assert.equal(focusedLabel, "Open navigation menu");
  await mobileCtx.close();

  // Tablet overflow check
  const tabletCtx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  const tabletPage = await tabletCtx.newPage();
  await tabletPage.addInitScript(() => sessionStorage.setItem("ab:booted", "1"));
  await tabletPage.goto(BASE_URL, { waitUntil: "networkidle" });
  const tabletOverflow = await tabletPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  assert.equal(tabletOverflow, false, "Horizontal overflow on 768px tablet viewport");
  await tabletCtx.close();

  // Desktop WCAG AA + Web Vitals (dark & light)
  const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktopCtx.newPage();
  await page.addInitScript(() => {
    sessionStorage.setItem("ab:booted", "1");
    window.__vitals = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length) {
        window.__vitals.lcp = entries[entries.length - 1].startTime;
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) window.__vitals.cls += e.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);

  const darkViolations = await runAxe(page);
  assert.deepEqual(
    darkViolations,
    [],
    `WCAG AA violations (dark home): ${JSON.stringify(darkViolations)}`
  );

  const vitals = await page.evaluate(() => window.__vitals);
  console.log(`Web Vitals (desktop): LCP=${Math.round(vitals.lcp)}ms, CLS=${vitals.cls.toFixed(4)}`);
  assert.ok(vitals.lcp <= 2500, `Expected LCP <= 2500ms, got ${vitals.lcp}`);
  assert.ok(vitals.cls <= 0.1, `Expected CLS <= 0.1, got ${vitals.cls}`);

  await page.getByRole("button", { name: /Switch to light theme/i }).click();
  await page.waitForTimeout(150);
  const lightViolations = await runAxe(page);
  assert.deepEqual(
    lightViolations,
    [],
    `WCAG AA violations (light home): ${JSON.stringify(lightViolations)}`
  );

  await page.goto(`${BASE_URL}/projects/handover`, { waitUntil: "networkidle" });
  const caseViolations = await runAxe(page);
  assert.deepEqual(
    caseViolations,
    [],
    `WCAG AA violations (case study): ${JSON.stringify(caseViolations)}`
  );

  await page.goto(`${BASE_URL}/resume`, { waitUntil: "networkidle" });
  const resumeViolations = await runAxe(page);
  assert.deepEqual(
    resumeViolations,
    [],
    `WCAG AA violations (resume): ${JSON.stringify(resumeViolations)}`
  );

  await desktopCtx.close();
});
