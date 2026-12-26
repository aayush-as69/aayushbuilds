import test from "node:test";
import assert from "node:assert/strict";
import { noGraphics, pageWidth, visitSite } from "./site.mjs";

// What happens on the way from one page to another, and back.
const { open } = visitSite(3193);

const path = (page) => page.evaluate(() => location.pathname + location.search + location.hash);
const inView = (page, selector) => page.locator(selector).evaluate((element) => { const { top, bottom } = element.getBoundingClientRect(); return top < innerHeight * 0.6 && bottom > 0; });

test("Back returns to the page and the place that a link within it led to", async (t) => {
  const page = await open(t, "/");
  await page.getByRole("link", { name: "See my work" }).click();
  await page.waitForURL("**/#work");
  assert.ok(await inView(page, "#work"));
  await page.locator("#work li a").first().click();
  await page.waitForURL("**/projects/flowforge");
  await page.getByRole("link", { name: "See how it works" }).click();
  await page.waitForURL("**/projects/flowforge#walkthrough");
  await page.locator("main nav a").last().click();
  await page.waitForURL("**/projects/annsetu");
  await page.goBack();
  await page.getByRole("heading", { level: 1, name: "FlowForge" }).waitFor();
  assert.equal(await path(page), "/projects/flowforge#walkthrough");
  await page.goBack();
  await page.goBack();
  await page.getByRole("heading", { level: 1, name: /Aayush/ }).waitFor();
  assert.equal(await path(page), "/#work");

  // The same with a number on the machinery page.
  await page.visit("/machinery");
  await page.locator("[data-piece=gear]").click();
  await page.waitForURL("**/machinery#gear");
  await page.getByRole("link", { name: "Back to the table" }).click();
  await page.waitForURL((address) => address.pathname === "/");
  await page.goBack();
  await page.getByRole("heading", { level: 1, name: "Behind the machinery" }).waitFor();
  assert.deepEqual(page.errors, []);
});

test("links to a part of a page take the keyboard there as well", async (t) => {
  const page = await open(t, "/projects");
  for (const [name, part] of [["About", "#about"], ["Contact", "#contact"]]) {
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(`**/${part}`);
    await page.waitForFunction((selector) => document.activeElement === document.querySelector(selector), part);
    await page.keyboard.press("Tab");
    assert.ok(await page.evaluate((selector) => document.querySelector(selector).contains(document.activeElement), part), name);
  }
  await page.visit("/resume");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.activeElement.id === "main");
  assert.deepEqual(page.errors, []);
});

test("an open Editions menu never locks the next page", async (t) => {
  const page = await open(t, "/projects");
  await page.locator(".name").click();
  await page.waitForURL((address) => address.pathname === "/");
  await page.getByRole("button", { name: /^Seasonal editions/ }).click();
  await page.getByRole("dialog").waitFor();
  await page.goBack();
  await page.waitForURL("**/projects");
  await page.getByRole("button", { name: /^Solo/ }).click();
  assert.equal(await page.locator("dialog[open]").count(), 0);
  assert.deepEqual(page.errors, []);
});

test("the menu's Work leads back to every project, and a filter leaves a playing laptop alone", async (t) => {
  const page = await open(t, "/projects?show=ai&as=list"), names = page.locator("main li h2");
  // With a filter that came with the address, and with one that was chosen here.
  for (const choose of [() => {}, async () => { await page.getByRole("button", { name: /^AI/ }).click(); await page.getByRole("button", { name: "List" }).click(); }]) {
    await choose();
    await page.getByRole("button", { name: "List", pressed: true }).waitFor();
    assert.equal(await names.count(), 6);
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Work" }).click();
    await page.waitForURL((address) => address.pathname === "/projects" && !address.search);
    await page.getByRole("button", { name: "Laptops", pressed: true }).waitFor();
    assert.equal(await names.count(), 12);
  }

  await page.getByRole("button", { name: /^Play FlowForge/ }).click();
  await page.getByRole("button", { name: "Stop FlowForge" }).waitFor();
  await page.getByRole("button", { name: /^Solo/ }).click();
  await page.waitForTimeout(400);
  assert.equal(await page.getByRole("button", { name: "Stop FlowForge" }).count(), 1);
  assert.deepEqual(page.errors, []);
});

test("choosing another look on a shared link keeps its project", async (t) => {
  const page = await open(t, "/?edition=monsoon&project=annsetu");
  await page.getByRole("button", { name: /^Seasonal editions/ }).click();
  await page.locator('[data-option="eid"]').click();
  assert.equal(await path(page), "/?project=annsetu");
  await page.reload();
  await page.getByRole("region", { name: "Project cards" }).getByRole("link", { name: "AnnSetu" }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.edition), "eid");
  assert.deepEqual(page.errors, []);
});

test("the theme follows in other tabs, and the phone's bar has the colour of the page", async (t) => {
  const page = await open(t, "/projects"), other = await page.context().newPage();
  const bar = (tab) => tab.evaluate(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase());
  await other.goto(page.url());
  await other.waitForFunction(() => window.greeted);
  assert.equal(await bar(page), "#f7f6f2");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await other.getByRole("button", { name: "Switch to light theme" }).waitFor();
  assert.equal(await other.evaluate(() => document.documentElement.dataset.theme), "dark");
  for (const tab of [page, other]) assert.equal(await bar(tab), "#111210");
  await page.locator(".name").click();
  await page.waitForURL((address) => address.pathname === "/");
  await page.waitForFunction(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase() === "#0b1f19");
  await page.goBack();
  await page.waitForFunction(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase() === "#111210");
  assert.deepEqual(page.errors, []);
});

test("without a connection the table keeps its last picture, and catches up later", async (t) => {
  const page = await open(t, "/", { before: noGraphics }), cards = page.getByRole("region", { name: "Project cards" });
  const drawn = () => cards.locator("picture:last-child img").evaluate((image) => [image.currentSrc.split("/").pop().split(".")[0], image.naturalWidth > 0]);
  await page.waitForLoadState("load");
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Next project" }).click();
  await cards.getByRole("link", { name: "AnnSetu" }).waitFor();
  await page.waitForTimeout(600);
  assert.deepEqual(await drawn(), ["flowforge", true]);
  await page.context().setOffline(false);
  await cards.locator('picture:last-child img[src*="annsetu"]').waitFor();
  await page.waitForFunction(() => document.querySelector("[data-view] picture:last-child img").naturalWidth > 0);
  assert.deepEqual(page.errors, []);
});

test("nobody is read out twelve names while the New Year table turns itself", async (t) => {
  const page = await open(t, "/", { look: "new-year" }), words = page.locator("[data-view] [aria-live]");
  await page.waitForFunction(() => document.querySelector("[data-behind]").width > 300, null, { timeout: 30000 });
  await page.getByRole("button", { name: "Strike midnight" }).click();
  await words.getByRole("link", { name: "AnnSetu" }).waitFor({ timeout: 15000 });
  assert.equal(await words.getAttribute("aria-live"), "off");
  await page.getByRole("button", { name: "Next project" }).click();
  assert.equal(await words.getAttribute("aria-live"), "polite");
  assert.deepEqual(page.errors, []);
});

test("twice as large text still fits on a phone", async (t) => {
  const page = await open(t, "/", { viewport: { width: 390, height: 844 } });
  await page.addStyleTag({ content: "html { font-size: 200% } body { font-size: 34px }" });
  assert.ok(await pageWidth(page) <= 390, `${await pageWidth(page)} px wide`);
  const apart = await page.locator("#about dl > div").evaluateAll((rows) => rows.map((row) => {
    const [name, items] = [...row.children].map((part) => { const range = document.createRange(); range.selectNodeContents(part); return range.getBoundingClientRect(); });
    return items.left - name.right;
  }));
  assert.ok(Math.min(...apart) >= 0, `The skills overlap by ${-Math.min(...apart)} px`);
});
