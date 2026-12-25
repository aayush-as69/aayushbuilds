import test from "node:test";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../../scripts/launch-browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const axeSource = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core"), "utf8");

// Runs the production build and a browser for one test file. Each file takes its own port.
export function visitSite(port) {
  const url = `http://127.0.0.1:${port}`;
  let server, browser;

  test.before(async () => {
    server = spawn(
      process.execPath,
      [path.join(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", String(port), "-H", "127.0.0.1"],
      { cwd: ROOT, stdio: "ignore" },
    );
    const deadline = Date.now() + 25000;
    while (!(await fetch(url).then(({ ok }) => ok, () => false))) {
      if (Date.now() > deadline) throw new Error("Next server failed to start in time");
      await new Promise((resolve) => { setTimeout(resolve, 250); });
    }
    browser = await launchBrowser();
  });

  test.after(async () => {
    await browser?.close();
    server?.kill("SIGTERM");
  });

  // Opens a page and waits until React has taken it over, so the first click isn't lost. It doesn't wait for the
  // pictures, which a slow computer takes a while to resize. `before` runs in the page before anything else does.
  // Errors on the page are kept in `page.errors`.
  async function open(t, route = "/", { before, ...options } = {}) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
    t.after(() => context.close());
    if (before) await context.addInitScript(before);
    const page = await context.newPage();
    page.errors = [];
    page.on("pageerror", (error) => page.errors.push(error.message));
    page.visit = async (to) => {
      const response = await page.goto(`${url}${to}`, { waitUntil: "domcontentloaded" });
      if (options.javaScriptEnabled !== false) await page.waitForFunction(() => window.greeted);
      return response;
    };
    page.response = await page.visit(route);
    return page;
  }

  return { url, open };
}

// Everything axe finds wrong with the page, or with one part of it.
export async function violations(page, part) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async (selector) => {
    const results = await window.axe.run(selector || document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    });
    return results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }));
  }, part);
}

export const setTheme = (page, theme) => page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
export const pageWidth = (page) => page.evaluate(() => document.documentElement.scrollWidth);
