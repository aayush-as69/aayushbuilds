// Makes the site's pictures ahead of time, at the sizes they are shown at: every project's screenshot on a brass
// laptop, in public/laptops, a small copy of the screenshot for the gallery, in public/projects/small, and the
// homepage's preview picture for links, in app/opengraph-image.jpg.
// Run it after changing a screenshot, a card or the name: node scripts/draw-pictures.mjs [preview] [slug ...]
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { numeral } from "../data/cards.js";
import { projects } from "../data/projects.js";
import { profile } from "../data/site.js";
import { launchBrowser } from "./launch-browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "http://pictures.test";
const TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wanted = process.argv.slice(2);
const asked = (name) => !wanted.length || wanted.includes(name);

// The functions below run in the page. Drawings are made at twice their size and then shrunk, for smooth edges.
async function drawLaptop({ shot, width, height }) {
  const [{ Renderer }, { Mesh }, laptop, { box, lookAt, multiply, perspective, unit }] = await Promise.all(
    ["renderer", "mesh", "objects/laptop", "math"].map((name) => import(`/lib/clockwork/${name}.js`)),
  );
  const renderer = new Renderer(document.createElement("canvas"));
  const mesh = new Mesh();
  const groups = laptop.build(mesh);
  renderer.setMesh(mesh);
  renderer.check();
  renderer.resize(width * 2, height * 2);

  const image = new Image();
  image.src = `/public${shot}`;
  await image.decode();
  const screen = Object.assign(document.createElement("canvas"), { width: 1440, height: 900 });
  screen.getContext("2d").drawImage(image, 0, 0, 1440, 900);

  const pixels = 4; // the lines are drawn for a picture shown about 800 pixels wide
  const target = [0, 1.45, 0], distance = 17, pitch = 0.18;
  const eye = [0, target[1] + Math.sin(pitch) * distance, Math.cos(pitch) * distance];
  const zoom = (width * 0.715 * distance) / 5.1;
  const lamp = unit([-0.50, 0.70, 0.62]);
  renderer.render({
    solid: laptop.pose(groups, { turn: -0.36, open: -0.22, picture: renderer.picture(screen) }),
    view: multiply(perspective({ zoom, near: 6, far: 50, width, height, at: [width * 0.488, height * 0.515] }), lookAt(eye, target)),
    eye, lamp: multiply(box(5, 1, 60), lookAt(lamp.map((side) => side * 30), [0, 1, 0])), key: lamp, fill: unit([0.78, 0.18, 0.60]),
    spacing: 2.5 * pixels, lens: [6, 50, 1 / (zoom * 2), pixels], glow: [-9, -9],
    // No glow, so the edges are exactly the green the page puts behind them.
    ground: [0x0e / 255, 0x2f / 255, 0x26 / 255], fade: [0, 0, 0, 0],
  });
  return [width, 720].map((wide) => window.shrink(renderer.canvas, wide, "image/webp", 0.74));
}

async function drawPreview({ cards, name, line, width, height, card }) {
  const [{ Renderer }, { buildScene, compose }, { cardBack, cardFace, signature }] = await Promise.all(
    ["renderer", "scene", "pictures"].map((file) => import(`/lib/clockwork/${file}.js`)),
  );
  for (const [family, file] of [["Roman", "double-pica"], ["Sans", "instrument-sans"]]) {
    document.fonts.add(await new FontFace(family, `url(/public/fonts/${file}.woff2)`, family === "Sans" ? { weight: "400 700" } : {}).load());
  }
  const renderer = new Renderer(document.createElement("canvas"));
  const { mesh, groups } = await buildScene();
  renderer.setMesh(mesh);
  renderer.check();
  renderer.resize(width * 2, height * 2);
  const faces = await Promise.all(cards.map(async (each) => renderer.picture(await cardFace({ ...each, roman: "Roman" }))));
  renderer.render(compose(groups, {
    width, height, pixels: 2, card, fade: [0.5, 0, 0.02, 0.1], ground: [0x0b / 255, 0x1f / 255, 0x19 / 255],
    turn: 0, lean: [0, 0], lift: cards.map(() => 0), risen: cards.map(() => 1), forward: cards.map((_, i) => (i ? 0 : 1)),
    faces, reverse: renderer.picture(await cardBack()), signature: renderer.picture(signature({ name, roman: "Roman" }), renderer.gl.REPEAT),
  }));
  return window.shrink(renderer.canvas, width, "image/jpeg", 0.92, (context) => {
    context.fillStyle = "#f4eedd";
    context.font = "640 112px Sans";
    context.letterSpacing = "-7px";
    name.split(" ").forEach((word, i) => context.fillText(word, 62, 250 + i * 103));
    context.fillStyle = "#f3dbab";
    context.font = "46px Roman";
    context.letterSpacing = "0px";
    line.forEach((part, i) => context.fillText(part, 66, 426 + i * 50));
  });
}

async function shrinkShot({ shot, width }) {
  const image = new Image();
  image.src = `/public${shot}`;
  await image.decode();
  return window.shrink(image, width, "image/webp", 0.8);
}

const browser = await launchBrowser();
const page = await browser.newPage();
// Serves the repository's own files, with the cards where the site would have them.
await page.route(`${HOST}/**`, async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Pictures</title>" });
  const file = path.join(ROOT, pathname.startsWith("/cards/") ? "public" : "", path.normalize(pathname));
  return route.fulfill({ contentType: TYPES[path.extname(file)], body: await fs.readFile(file) }).catch(() => route.fulfill({ status: 404 }));
});
await page.addInitScript(() => {
  window.shrink = (large, width, type, quality, write = () => {}) => {
    const small = Object.assign(document.createElement("canvas"), { width, height: (width / large.width) * large.height });
    const context = small.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(large, 0, 0, small.width, small.height);
    write(context);
    return small.toDataURL(type, quality).split(",")[1];
  };
});
await page.goto(HOST);

async function save(file, picture) {
  await fs.mkdir(path.dirname(path.join(ROOT, file)), { recursive: true });
  await fs.writeFile(path.join(ROOT, file), Buffer.from(picture, "base64"));
  console.log(`${file} ${Math.round((picture.length * 0.75) / 1024)} KB`);
}

for (const { slug, shot } of projects.filter((project) => asked(project.slug))) {
  const [large, small] = await page.evaluate(drawLaptop, { shot, width: 1600, height: 1000 });
  await save(`public/laptops/${slug}.webp`, large);
  await save(`public/laptops/small/${slug}.webp`, small);
  await save(`public/projects/small/${slug}.webp`, await page.evaluate(shrinkShot, { shot, width: 640 }));
}
if (asked("preview")) {
  const cards = projects.map(({ slug, name }, index) => ({ slug, name, numeral: numeral(index + 1) }));
  await save("app/opengraph-image.jpg", await page.evaluate(drawPreview, {
    cards, name: profile.name, line: ["I build web apps", "and AI tools."], width: 1200, height: 630, card: { x: 904, y: 262, width: 224 },
  }));
}
await browser.close();
