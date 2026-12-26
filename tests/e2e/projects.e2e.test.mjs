import test from "node:test";
import assert from "node:assert/strict";
import { featured, projects } from "../../data/projects.js";
import { pageWidth, setTheme, violations, visitSite } from "./site.mjs";

const { open } = visitSite(3197);

const gallery = (page) => page.getByRole("region", { name: "Landing pages" });
const tiles = (page) => page.locator("li:has([data-picture])").getByRole("link");
const motion = (page) => gallery(page).locator("ul").evaluateAll((tracks) => tracks.map((track) => {
  const [drift] = track.getAnimations();
  return { state: drift?.playState, y: new DOMMatrix(getComputedStyle(track).transform).m42 };
}));

test("the work page lists every project with its picture, name and one line", async (t) => {
  const page = await open(t, "/projects");
  assert.equal(await tiles(page).count(), projects.length);
  for (const [index, { slug, name, tagline }] of projects.entries()) {
    const tile = tiles(page).nth(index);
    assert.equal(await tile.getAttribute("href"), `/projects/${slug}`);
    assert.ok(await tile.getByRole("heading", { name }).isVisible());
    assert.ok(await tile.getByText(tagline).isVisible());
  }
  await tiles(page).last().click();
  await page.waitForURL(`**/projects/${projects.at(-1).slug}`);
  await page.getByRole("link", { name: "All work" }).click();
  await page.waitForURL("**/projects");
  assert.deepEqual(page.errors, []);
});

test("the work page can show one kind of project, and a short list, and both stay in the address", async (t) => {
  const page = await open(t, "/projects"), names = () => page.locator("main li h2").allInnerTexts();
  const of = (kind) => projects.filter(({ kinds, liveDemo }) => (kind === "Live demo" ? liveDemo : kinds.includes(kind))).map(({ name }) => name);
  // The landing pages beside the heading are of the same projects, and nothing below them moves.
  const pictured = async () => (await gallery(page).locator("li:not([aria-hidden])").allInnerTexts()).map((name) => name.trim()).sort();
  const { height } = await gallery(page).boundingBox();
  for (const kind of ["Solo", "Team", "AI", "Hackathon", "Live demo"]) {
    const filter = page.getByRole("button", { name: `${kind} ${of(kind).length}` });
    await filter.click();
    assert.equal(await filter.getAttribute("aria-pressed"), "true");
    assert.deepEqual(await names(), of(kind), kind);
    assert.deepEqual(await pictured(), of(kind).sort(), kind);
    assert.equal((await gallery(page).boundingBox()).height, height, kind);
    // Enough cards in both columns to go round without a gap.
    const [window, ...tracks] = await gallery(page).locator("div:has(> ul), ul").evaluateAll((all) => all.map((each) => each.offsetHeight));
    for (const track of tracks) assert.ok(track / 2 >= window, `${kind} leaves a gap`);
  }
  await page.getByRole("button", { name: "List" }).click();
  assert.equal(await page.locator("main [data-picture]").count(), 0);
  assert.deepEqual(await names(), of("Live demo"));
  assert.match(page.url(), /\?show=live-demo&as=list$/);
  assert.deepEqual(await violations(page), []);

  // The choice is still there after a visit to a project, and for whoever gets the link.
  await page.getByRole("link", { name: "BriefReady", exact: true }).last().click();
  await page.waitForURL("**/projects/briefready");
  await page.goBack();
  await page.getByRole("button", { name: "List" }).waitFor();
  assert.deepEqual(await names(), of("Live demo"));
  await page.getByRole("button", { name: /^All/ }).click();
  assert.equal((await names()).length, projects.length);
  assert.match(page.url(), /\/projects\?as=list$/);
  assert.deepEqual(page.errors, []);
});

test("every project page says what it is, how it works and where to see it", async (t) => {
  const page = await open(t, "/projects");
  for (const [index, { slug, name, about, problem, steps, build, learned, now, context, github, liveDemo }] of projects.entries()) {
    await page.visit(`/projects/${slug}`);
    const main = page.locator("main");
    assert.equal(await page.locator("h1").innerText(), name);
    for (const text of [about, problem, build.hardest, build.choice, build.outcome, learned, now, context]) assert.ok(await main.getByText(text, { exact: true }).isVisible(), `${slug}: ${text}`);
    assert.deepEqual(await main.locator("ol h3").allInnerTexts(), steps.map(({ title }) => title), slug);
    await main.getByRole("img", { name: `${name} open on a laptop` }).evaluate((image) => image.decode());
    assert.equal(await main.getByRole("link", { name: `${name} on GitHub` }).getAttribute("href"), github);
    const demo = main.getByRole("link", { name: `${name} live demo` });
    assert.equal(await demo.count(), liveDemo ? 1 : 0, slug);
    if (liveDemo) assert.equal(await demo.getAttribute("href"), liveDemo);

    const around = await page.getByRole("navigation", { name: "More work" }).getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    assert.deepEqual(around, [projects.at(index - 1), projects[(index + 1) % projects.length]].map((project) => `/projects/${project.slug}`));
  }
  assert.deepEqual(page.errors, []);
});

test("a demo that has to wake up is woken as soon as someone opens its project, once", async (t) => {
  const page = await open(t, "/projects/handover"), calls = [];
  await page.context().route(/onrender\.com/, (route) => { calls.push(route.request().url()); return route.abort(); });
  await page.getByText("The demo can take a minute to wake up.").waitFor();
  await page.waitForTimeout(3000);
  assert.deepEqual(calls, ["https://handover-6s91.onrender.com/"]);
  await page.visit("/projects/briefready");
  await page.waitForTimeout(1600);
  assert.equal(calls.length, 1, "BriefReady’s demo never sleeps");
  assert.equal(await page.getByText("wake up").count(), 0);
});

test("headings never skip a level", async (t) => {
  const page = await open(t);
  for (const route of ["/", "/projects", "/resume", ...projects.map(({ slug }) => `/projects/${slug}`)]) {
    await page.visit(route);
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

test("with reduced motion a filter fades the other landing pages and leaves everything in its place", async (t) => {
  const page = await open(t, "/projects?show=team", { reducedMotion: "reduce" });
  await page.getByRole("button", { name: /^Team/, pressed: true }).waitFor();
  const cards = gallery(page).locator("li:visible"), team = projects.filter(({ kinds }) => kinds.includes("Team")).map(({ name }) => name);
  assert.equal(await cards.count(), projects.length);
  const inUse = gallery(page).locator("li:visible:not([inert])");
  assert.deepEqual((await inUse.allInnerTexts()).map((name) => name.trim()).sort(), team.sort());
  const { height } = await gallery(page).boundingBox();
  await page.getByRole("button", { name: /^All/ }).click();
  assert.equal((await gallery(page).boundingBox()).height, height);
  assert.equal(await inUse.count(), projects.length);
  assert.deepEqual(page.errors, []);
});

test("reduced motion shows every landing page once and nothing moves", async (t) => {
  for (const width of [360, 1280]) {
    const page = await open(t, "/projects", { reducedMotion: "reduce", viewport: { width, height: 800 } });
    assert.equal(await gallery(page).locator("li:visible").count(), projects.length);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    assert.equal(await page.getByRole("button", { name: "Pause" }).isVisible(), false);
  }
});

test("without JavaScript every project is there and no dead buttons are", async (t) => {
  const page = await open(t, "/projects", { javaScriptEnabled: false });
  assert.equal(await tiles(page).count(), projects.length);
  assert.equal(await gallery(page).locator("li:visible").count(), projects.length);
  assert.equal(await page.locator("main button:visible").count(), 0);
});

test("no project page is wider than the screen, from 320 to 1440px", async (t) => {
  const page = await open(t, "/projects");
  for (const { slug } of projects) {
    await page.visit(`/projects/${slug}`);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 768, 1100, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(await pageWidth(page) <= width, `${slug} overflows at ${width}px`);
    }
  }
});

test("axe finds nothing wrong on the main project pages, in either theme", async (t) => {
  const page = await open(t, "/projects", { reducedMotion: "reduce" });
  for (const slug of [...featured.map((project) => project.slug), "meetloop"]) {
    await page.visit(`/projects/${slug}`);
    for (const theme of ["light", "dark"]) {
      await setTheme(page, theme);
      assert.deepEqual(await violations(page), [], `${theme}: ${slug}`);
    }
  }
});
