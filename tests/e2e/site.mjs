import test from "node:test";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../../scripts/launch-browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const axeSource = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core"), "utf8");

// The homepage's look follows the calendar, but the tests see the same one every day. EDITION=winter, for instance, runs
// them all in another.
const LOOK = process.env.EDITION ?? "classic";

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
  // pictures, which a slow computer takes a while to resize. `before` runs in the page before anything else does, and
  // `look` is what the visitor chose earlier.
  // Errors on the page are kept in `page.errors`.
  async function open(t, route = "/", { before, look = LOOK, ...options } = {}) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
    t.after(() => context.close());
    await context.addInitScript((key) => { try { localStorage.getItem("ab:edition") ?? localStorage.setItem("ab:edition", key); } catch { /* No storage on this page */ } }, look);
    if (before) await context.addInitScript(before);
    // The real demos aren't woken by the tests.
    await context.route(/onrender\.com/, (request) => request.abort());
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

// How well something can be read on the first solid colour behind it.
export const contrast = (locator) => locator.evaluate((element) => {
  const paper = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const mix = (colour, [r, g, b]) => {
    paper.fillStyle = `rgb(${r} ${g} ${b})`;
    paper.fillRect(0, 0, 1, 1);
    paper.fillStyle = colour;
    paper.fillRect(0, 0, 1, 1);
    return [...paper.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const behind = [];
  for (let at = element; at; at = at.parentElement) behind.unshift(getComputedStyle(at).backgroundColor);
  const under = behind.reduce((below, colour) => mix(colour, below), [255, 255, 255]), ink = mix(getComputedStyle(element).color, under);
  const [dark, light] = [under, ink].map((colour) => colour
    .map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)).sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
});

// The table only appears where the graphics are fast. Tests may run without a graphics chip, so let it in anyway…
export function allowSlowGraphics() {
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
export function noGraphics() {
  HTMLCanvasElement.prototype.getContext = () => null;
}

export const setTheme = (page, theme) => page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
export const pageWidth = (page) => page.evaluate(() => document.documentElement.scrollWidth);
