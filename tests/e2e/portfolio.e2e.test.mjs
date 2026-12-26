import test from "node:test";
import assert from "node:assert/strict";
import { featured, projects } from "../../data/projects.js";
import { profile } from "../../data/site.js";
import { pageWidth, setTheme, violations, visitSite } from "./site.mjs";

const { url, open } = visitSite(3199);
const phone = { viewport: { width: 390, height: 700 } };

test("the homepage works from the keyboard, and remembers the theme", async (t) => {
  const page = await open(t);
  assert.match(await page.locator("h1").innerText(), /Aayush/);

  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to main content");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "main");

  await page.getByRole("link", { name: "See my work" }).press("Enter");
  await page.waitForURL("**/#work");
  await page.getByRole("link", { name: "Contact me" }).press("Enter");
  await page.waitForURL("**/#contact");

  await page.getByRole("button", { name: "Switch to dark theme" }).press("Enter");
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).press("Enter");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.deepEqual(page.errors, []);
});

test("the homepage shows six projects, each one a single link, and leads to the rest", async (t) => {
  const page = await open(t);
  const tiles = page.locator("#work li").getByRole("link");
  assert.equal(await tiles.count(), featured.length);
  for (const [index, { slug, name, tagline }] of featured.entries()) {
    const tile = tiles.nth(index);
    assert.equal(await tile.getAttribute("href"), `/projects/${slug}`);
    assert.ok(await tile.getByRole("heading", { name }).isVisible());
    assert.ok(await tile.getByText(tagline).isVisible());
    await tile.scrollIntoViewIfNeeded();
    await page.locator("#work li").nth(index).locator("img").evaluate((image) => image.decode());
  }
  await page.getByRole("link", { name: `See all ${projects.length} projects` }).click();
  await page.waitForURL("**/projects");
});

test("the email address can be copied, and is at the foot of every page with my name at the top", async (t) => {
  const page = await open(t, "/#contact", { permissions: ["clipboard-read", "clipboard-write"] });
  await page.getByRole("button", { name: "Copy address" }).click();
  await page.getByRole("status").filter({ hasText: "Email address copied" }).waitFor({ state: "attached" });
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), profile.email);

  for (const route of ["/", "/projects", "/projects/annsetu", "/resume", "/no-such-page"]) {
    await page.visit(route);
    assert.equal(await page.getByRole("banner").getByRole("link", { name: profile.name }).getAttribute("href"), "/", route);
    assert.equal(await page.getByRole("contentinfo").getByRole("link", { name: profile.email }).getAttribute("href"), `mailto:${profile.email}`, route);
  }
});

test("the résumé can be reached, printed and downloaded", async (t) => {
  const page = await open(t);
  await page.getByRole("link", { name: "Résumé", exact: true }).first().click();
  await page.waitForURL("**/resume");
  assert.equal(await page.locator("h1").innerText(), "Résumé");
  await page.evaluate(() => { window.print = () => { window.printed = true; }; });
  await page.getByRole("button", { name: "Print résumé" }).click();
  assert.equal(await page.evaluate(() => window.printed), true);
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download PDF" }).click();
  assert.equal((await download).suggestedFilename(), "Aayush-Singh-Resume.pdf");
});

test("on a phone the résumé is short, and has the whole year in it", async (t) => {
  const page = await open(t, "/resume", { viewport: { width: 390, height: 844 } });
  // It is just under six screens long. Text is a little wider on some computers.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  assert.ok(height < 844 * 6.5, `${height} px is too long`);
  assert.ok(await page.getByText("Office purchases, from request to invoice").isVisible());
  assert.deepEqual(await page.locator("#year h3").allInnerTexts(), ["October", "November", "December"]);
  await page.locator("#year").getByRole("link", { name: "FlowForge" }).click();
  await page.waitForURL("**/projects/flowforge");
  assert.deepEqual(page.errors, []);
});

test("every page shares its own picture, small enough for WhatsApp", async (t) => {
  const page = await open(t);
  const content = (property) => page.locator(`meta[property="${property}"]`).getAttribute("content");
  const seen = new Set();
  for (const route of ["/", "/projects", "/machinery", ...projects.map(({ slug }) => `/projects/${slug}`)]) {
    await page.visit(route);
    assert.match(await content("og:image:alt"), /Aayush Singh/, route);
    const { pathname, search } = new URL(await content("og:image"));
    const { size, bytes } = await page.evaluate(async (address) => {
      const file = await fetch(address).then((response) => response.blob());
      const { width, height } = await createImageBitmap(file);
      return { size: [width, height], bytes: file.size };
    }, `${pathname}${search}`);
    assert.deepEqual(size, [1200, 630], route);
    assert.ok(bytes < 600_000, `The picture for ${route} is ${bytes} bytes`);
    seen.add(pathname);
  }
  assert.equal(seen.size, projects.length + 3, "Two pages share the same picture");

  const sitemap = await (await page.request.get(`${url}/sitemap.xml`)).text();
  for (const { slug } of projects) assert.ok(sitemap.includes(`/projects/${slug}</loc>`), slug);
});

test("a missing page shows the star card and a way back", async (t) => {
  const page = await open(t, "/no-such-page", { viewport: { width: 320, height: 640 } });
  assert.equal(page.response.status(), 404);
  assert.equal(await page.locator("h1").innerText(), "Page not found");
  assert.match(await page.title(), /^Page not found/);
  await page.locator("img[src='/cards/star.webp']").evaluate((image) => image.decode());
  assert.equal(await page.getByRole("link", { name: "Go to the homepage" }).getAttribute("href"), "/");
  await page.getByRole("link", { name: "See all my work" }).click();
  await page.waitForURL("**/projects");
  assert.equal((await page.visit("/projects/unknown-project")).status(), 404);

  // The star is the deck: it draws one project after another, and never the same one twice in a row.
  await page.getByRole("button", { name: "Draw a card" }).click();
  const drawn = page.locator("main p[aria-live] a"), first = await drawn.innerText();
  await page.getByRole("button", { name: "Draw another card" }).click();
  assert.notEqual(await drawn.innerText(), first);
  await drawn.click();
  await page.waitForURL("**/projects/*");
  assert.deepEqual(page.errors, []);
});

test("nothing is wider than the screen, from 320 to 1440px", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce" });
  for (const width of [320, 375, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/projects", "/projects/voiceops", "/resume"]) {
      await page.visit(route);
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await pageWidth(page) <= width, `${route} overflows at ${width}px`);
      // What a season draws from one edge of the screen to the other isn't content.
      await page.addStyleTag({ content: "main section::before, main section::after { display: none !important; }" });
      const wide = await page.locator("main section, main article").evaluateAll((elements) => elements
        .filter((element) => element.scrollWidth > element.clientWidth + 1)
        .map((element) => element.id || element.ariaLabel || element.className));
      // The table on the homepage runs past the edges of the screen on purpose.
      assert.deepEqual(wide.filter((name) => name !== "Project cards" && !/band/.test(name)), [], `${route} has wide content at ${width}px`);
    }
  }
});

test("axe finds nothing wrong on any kind of page, in either theme", async (t) => {
  for (const options of [{}, phone]) {
    const page = await open(t, "/", options);
    for (const route of ["/", "/projects", "/projects/handover", "/resume", "/no-such-page"]) {
      await page.visit(route);
      for (const theme of ["light", "dark"]) {
        await setTheme(page, theme);
        assert.deepEqual(await violations(page), [], `${theme}: ${route}`);
      }
    }
  }
});
