// Makes the site's pictures ahead of time, at the sizes they are shown at: every project's screenshot on a brass
// laptop, in public/laptops, with a strip of frames of the laptop opening, a small copy of the screenshot for the
// gallery, in public/projects/small, the card table with each card in front, in public/table, the same table in pieces,
// in public/machinery.avif, and the preview pictures for links to the homepage and to the page about the table. Run it after
// changing a screenshot, a card, the mark or the name:
// node scripts/draw-pictures.mjs [opening] [table] [christmas] [winter] [new-year and the other looks] [machinery] [resume] [preview] [slug ...]
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { numeral } from "../data/cards.js";
import { looks } from "../data/looks.js";
import { projects } from "../data/projects.js";
import { profile, resumeData } from "../data/site.js";
import { launchBrowser } from "./launch-browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "http://pictures.test";
const TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const OPENING = { width: 520, height: 325, frames: 26 };
// The sizes and reach here are also in components/Collection.module.css.
const TABLE = {
  wide: { card: 222, sides: [3.1, 3.4, 1, 1.8], detail: 1.35 },
  narrow: { card: 172, sides: [1.22, 1.22, 1, 1.8], detail: 2 },
};
// In winter the globe reaches higher, and there is sky around it instead of plain green.
const WINTER = {
  wide: { card: 190, sides: [3.1, 3.4, 2, 1.8], detail: 1.35, room: 8.2 },
  narrow: { card: 140, sides: [1.79, 1.79, 1.9, 1.8], detail: 1.75, room: 7.2 },
};
const wanted = process.argv.slice(2);
const asked = (name) => !wanted.length || wanted.includes(name);

// The functions below run in the page. Drawings are made at twice their size and then shrunk, for smooth edges.
// Draws one laptop, from shut at a `start` of 0 to open at 1, or a strip of them opening for the browser to run through.
async function drawLaptops({ shot, width, height, frames = 1, start = 1, sizes = [width], quality = 0.74 }) {
  const [{ Renderer }, { Mesh }, laptop, { box, clamp, lookAt, mix, multiply, unit }] = await Promise.all(
    ["renderer", "mesh", "objects/laptop", "math"].map((name) => import(`/lib/clockwork/${name}.js`)),
  );
  const renderer = new Renderer(document.createElement("canvas"));
  const mesh = new Mesh();
  const groups = laptop.build(mesh);
  renderer.setMesh(mesh);
  renderer.check();
  renderer.resize(width * 2, height * 2);

  const load = async (file) => { const image = new Image(); image.src = file; await image.decode(); return image; };
  const surface = (wide, high, draw) => { const canvas = Object.assign(document.createElement("canvas"), { width: wide, height: high }); draw(canvas.getContext("2d")); return renderer.picture(canvas); };
  const image = shot && await load(`/public${shot}`), mark = await load("/assets/mark.svg");
  const picture = surface(1440, 900, (ctx) => (image ? ctx.drawImage(image, 0, 0, 1440, 900) : ctx.fillRect(0, 0, 1440, 900)));
  const sign = surface(720, 720, (ctx) => ctx.drawImage(mark, 0, 0, 720, 720));
  const lamp = unit([-0.50, 0.70, 0.62]);

  const strip = Object.assign(document.createElement("canvas"), { width, height: height * frames });
  const paper = strip.getContext("2d");
  paper.imageSmoothingQuality = "high";
  for (let frame = 0; frame < frames; frame += 1) {
    const t = frames > 1 ? frame / (frames - 1) : start;
    const swing = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const raise = 1 - (1 - clamp((t - 0.16) / 0.84)) ** 2.4;
    const between = (from, to, share) => (Array.isArray(from) ? from.map((side, i) => mix(side, to[i], share)) : mix(from, to, share));
    const pose = Object.fromEntries(Object.keys(laptop.SHOWN).map((key) => [key, between(laptop.SHUT[key], laptop.SHOWN[key], key === "open" ? raise : swing)]));
    // Step back a little halfway, where the lid stands tallest.
    const back = Math.sin(Math.PI * t);
    pose.zoom *= 1 - 0.12 * back;
    pose.at = [pose.at[0], pose.at[1] + 0.055 * back];
    const { eye, scale, view } = laptop.camera(pose, { width, height });
    const pixels = 4 * (width / 1600); // the lines are drawn for a picture shown about 800 pixels wide
    renderer.render({
      solid: laptop.pose(groups, { ...pose, picture, sign }), view, eye,
      lamp: multiply(box(5, 1, 60), lookAt(lamp.map((side) => side * 30), [0, 1, 0])),
      key: lamp, fill: unit([0.78, 0.18, 0.60]),
      spacing: 2.5 * pixels, lens: [laptop.NEAR, laptop.FAR, 1 / (scale * 2), pixels], glow: [-9, -9],
      // No glow, so the edges are exactly the green the page puts behind them.
      ground: [0x0e / 255, 0x2f / 255, 0x26 / 255], fade: [0, 0, 0, 0],
    });
    paper.drawImage(renderer.canvas, 0, frame * height, width, height);
  }
  return sizes.map((wide) => window.shrink(strip, wide, "image/webp", quality));
}

// Gets the card table ready, and returns what draws it at rest with one of the cards in front.
async function layTable({ cards, name }) {
  const [{ Renderer }, { buildScene, compose }, { cardBack, cardFace, signature }, { STEP }] = await Promise.all(
    ["renderer", "scene", "pictures", "objects/cards"].map((file) => import(`/lib/clockwork/${file}.js`)),
  );
  for (const [family, file] of [["Roman", "double-pica"], ["Sans", "instrument-sans"]]) {
    document.fonts.add(await new FontFace(family, `url(/public/fonts/${file}.woff2)`, family === "Sans" ? { weight: "400 700" } : {}).load());
  }
  const renderer = new Renderer(document.createElement("canvas"));
  const { mesh, groups } = await buildScene();
  renderer.setMesh(mesh);
  renderer.check();
  const faces = await Promise.all(cards.map(async (each) => renderer.picture(await cardFace({ ...each, roman: "Roman" }))));
  const reverse = renderer.picture(await cardBack()), engraved = renderer.picture(signature({ name, roman: "Roman" }), renderer.gl.REPEAT);
  window.drawTable = ({ width, height, card, front = 0, ruby = false, fade = [0, 0, 0, 0] }) => {
    renderer.ruby = ruby;
    renderer.resize(width * 2, height * 2);
    renderer.render(compose(groups, {
      width, height, pixels: 2, card, fade, ground: [0x0b / 255, 0x1f / 255, 0x19 / 255], faces, reverse, signature: engraved,
      turn: front * STEP, lean: [0, 0], lift: cards.map(() => 0), forward: cards.map((_, i) => Number(i === front)),
    }));
    return renderer.canvas;
  };
}

// The table as the homepage shows it until the live one is ready. `sides` says how far the picture reaches from the
// middle of the front card, in card widths: left, right, up and down.
const stillTable = ({ front, ruby, card, sides: [left, right, up, down], detail }) => {
  const width = Math.round((left + right) * card), height = Math.round((up + down) * card);
  const drawn = window.drawTable({ width, height, front, ruby, card: { x: left * card, y: up * card, width: card } });
  return window.shrink(drawn, Math.round(width * detail), "image/png");
};

// The same table as a snow globe, with the front card still frozen.
async function layWinter({ cards, name }) {
  const [{ createWinter }, { buildScene }, { cardFace, signature }, { STEP }] = await Promise.all(
    ["winter/look", "scene", "pictures", "objects/cards"].map((file) => import(`/lib/clockwork/${file}.js`)),
  );
  const canvas = document.createElement("canvas");
  const winter = await createWinter({ canvas, cards, options: { alpha: true, preserveDrawingBuffer: true } }), { renderer } = winter;
  const { mesh, groups } = await buildScene(winter.pieces);
  renderer.setMesh(mesh);
  renderer.check();
  await winter.ready();
  const faces = await Promise.all(cards.map(async (each) => renderer.picture(await cardFace({ ...each, roman: "Roman" }))));
  const engraved = renderer.picture(signature({ name, roman: "Roman" }), renderer.gl.REPEAT);
  window.drawWinter = ({ front, card, sides: [left, right, up, down], detail, room }) => {
    const width = Math.round((left + right) * card), height = Math.round((up + down) * card);
    winter.life.forEach((each, i) => Object.assign(each, { since: 0, clock: 0, cold: i === front ? 0.42 : 0.76 }));
    // Several pictures, each shifted by part of a pixel, average into one with smooth edges.
    for (let i = 0; i < 8; i += 1) winter.draw({
      groups, faces, signature: engraved, state: { turn: front * STEP, lift: cards.map(() => 0), lean: [0, 0] }, forward: cards.map((_, k) => Number(k === front)),
      card: { x: left * card, y: up * card, width: card }, box: { x: 0, y: 0, width, height }, band: { width, height }, fade: [0, 0, 0, 0], room,
      pixels: 2 * detail, ratio: 2 * detail, calm: i + 1, shift: [[0, 0], [0.25, -0.17], [-0.25, 0.17], [0.38, 0.39], [-0.38, -0.39], [-0.12, -0.28], [0.12, 0.28], [-0.44, 0.06]][i], bare: true,
    });
    const small = Object.assign(document.createElement("canvas"), { width: Math.round(width * detail), height: Math.round(height * detail) }), context = small.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(canvas, 0, 0, small.width, small.height);
    return small.toDataURL("image/png").split(",")[1];
  };
}

// The table in one of the looks from data/looks.js, at rest, on nothing: the page puts what is behind it there.
async function layLook({ cards, name, look }) {
  const [{ Renderer }, { buildScene, compose }, { cardBack, cardFace, signature }, { STEP }, { turnY }, file] = await Promise.all(
    ["renderer", "scene", "pictures", "objects/cards", "math", `looks/${look}`].map((each) => import(`/lib/clockwork/${each}.js`)),
  );
  const canvas = document.createElement("canvas"), renderer = new Renderer(canvas, { look: file.paint, preserveDrawingBuffer: true });
  const { mesh, groups } = await buildScene(file.pieces);
  renderer.setMesh(mesh);
  renderer.check();
  const faces = await Promise.all(cards.map(async (each) => renderer.picture(await cardFace({ ...each, roman: "Roman" }))));
  const reverse = renderer.picture(await cardBack(file.back)), engraved = renderer.picture(signature({ name, roman: "Roman" }), renderer.gl.REPEAT);
  window.drawLook = ({ front, card, sides: [left, right, up, down], detail }) => {
    const width = Math.round((left + right) * card), height = Math.round((up + down) * card), turn = front * STEP, pixels = 1.2 * detail;
    const forward = cards.map((_, i) => Number(i === front)), own = file.live({ cards, still: true, small: false, flat: false, play() {} });
    own.step(1 / 60, { turn, front, forward, spin: 0 });
    renderer.resize(Math.round(width * pixels), Math.round(height * pixels));
    // Several pictures, each shifted by part of a pixel, average into one with smooth edges.
    [[-0.125, -0.375], [0.375, -0.125], [0.125, 0.375], [-0.375, 0.125]].forEach(([x, y], i) => renderer.render(compose(groups, {
      width, height, pixels, card: { x: left * card + x / pixels, y: up * card + y / pixels, width: card }, fade: [0, 0, 0, 0], ground: [0, 0, 0], faces, reverse, signature: engraved,
      turn, lean: [0, 0], lift: cards.map(() => 0), forward, values: own.values?.(), parts: file.parts?.(groups, { table: turnY(-turn), turn, forward }),
    }), i + 1));
    const small = Object.assign(document.createElement("canvas"), { width: Math.round(width * detail), height: Math.round(height * detail) }), context = small.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(canvas, 0, 0, small.width, small.height);
    return small.toDataURL("image/png").split(",")[1];
  };
}

// The table in pieces, for the page about how it works, and the same with that page's name beside it for links.
async function drawMachine({ cards, name, title, width }) {
  const [{ Renderer }, { buildPieces, compose, ROOM }, { cardBack, cardFace, signature }] = await Promise.all(["renderer", "apart", "pictures"].map((file) => import(`/lib/clockwork/${file}.js`)));
  const canvas = document.createElement("canvas"), renderer = new Renderer(canvas, { preserveDrawingBuffer: true }), { mesh, groups } = buildPieces();
  renderer.setMesh(mesh);
  renderer.check();
  const faces = await Promise.all(cards.map(async (each) => renderer.picture(await cardFace({ ...each, roman: "Roman" }))));
  const reverse = renderer.picture(await cardBack()), engraved = renderer.picture(signature({ name, roman: "Roman" }), renderer.gl.REPEAT);
  const height = Math.round((width * ROOM.tall) / ROOM.wide), pixels = 2;
  renderer.resize(width * pixels, height * pixels);
  // Several pictures, each shifted by part of a pixel, average into one with smooth edges.
  [[-0.125, -0.375], [0.375, -0.125], [0.125, 0.375], [-0.375, 0.125]].forEach((shift, i) => renderer.render(compose(groups, {
    width, height, pixels, shift, turn: 0, apart: 1, faces, reverse, signature: engraved, ground: [0x0b / 255, 0x1f / 255, 0x19 / 255],
  }), i + 1));
  const paper = Object.assign(document.createElement("canvas"), { width: 1200, height: 630 }), context = paper.getContext("2d");
  context.fillStyle = "#0b1f19";
  context.fillRect(0, 0, 1200, 630);
  context.imageSmoothingQuality = "high";
  context.drawImage(canvas, 690, 4, (622 * width) / height, 622);
  context.fillStyle = "#f3dbab";
  context.font = "84px Roman";
  title.forEach((line, i) => context.fillText(line, 72, 138 + i * 92));
  context.fillStyle = "#eee5cf";
  context.font = "640 44px Sans";
  context.letterSpacing = "-2px";
  context.fillText(name, 72, 556);
  return [window.shrink(canvas, width * 1.5, "image/png"), paper.toDataURL("image/jpeg", 0.9).split(",")[1]];
}

// The table at the top of the résumé, twice as fine as it is shown.
const drawBanner = ({ width, height, card }) => window.shrink(window.drawTable({ width, height, card, fade: [0.42, 0, 0, 0] }), width * 2, "image/jpeg", 0.86);

async function drawPreview({ name, line, width, height, card }) {
  const drawn = window.drawTable({ width, height, card, fade: [0.5, 0, 0.02, 0.1] });
  return window.shrink(drawn, width, "image/jpeg", 0.92, (context) => {
    context.fillStyle = "#f4eedd";
    context.font = "640 112px Sans";
    context.letterSpacing = "-7px";
    name.split(" ").forEach((word, i) => context.fillText(word, 62, 250 + i * 103));
    context.fillStyle = "#f3dbab";
    context.font = "42px Roman";
    context.letterSpacing = "0px";
    line.forEach((part, i) => context.fillText(part, 66, 424 + i * 47));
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
  const file = path.join(ROOT, /^\/(cards|editions)\//.test(pathname) ? "public" : "", path.normalize(pathname));
  return route.fulfill({ contentType: TYPES[path.extname(file)], body: await fs.readFile(file) }).catch(() => route.fulfill({ status: 404 }));
});
await page.addInitScript(() => {
  window.shrink = (large, width, type, quality, write = () => {}) => {
    const small = Object.assign(document.createElement("canvas"), { width, height: (width / large.width) * large.height });
    const context = small.getContext("2d", { alpha: false });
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
  const [large, small] = await page.evaluate(drawLaptops, { shot, width: 1600, height: 1000, sizes: [1600, 720] });
  await save(`public/laptops/${slug}.webp`, large);
  await save(`public/laptops/small/${slug}.webp`, small);
  await save(`public/projects/small/${slug}.webp`, await page.evaluate(shrinkShot, { shot, width: 640 }));
}
if (asked("opening")) {
  const [strip] = await page.evaluate(drawLaptops, { ...OPENING, quality: 0.66 });
  await save("public/laptops/opening.webp", strip);
  const [first] = await page.evaluate(drawLaptops, { width: 1600, height: 1000, frames: 1, start: 0, sizes: [720] });
  await save("public/laptops/shut.webp", first);
}
const all = projects.map(({ slug, name }, index) => ({ slug, name, numeral: numeral(index + 1) }));
if (["table", "christmas", "preview", "resume", "winter", "machinery", ...Object.keys(looks)].some(asked)) await page.evaluate(layTable, { name: profile.name, cards: all });
// See-through pictures, for the browsers that read AVIF and for the others.
async function saveBoth(folder, name, drawn, [fine, coarse, width]) {
  await save(`${folder}/${name}.avif`, (await drawn.avif({ quality: fine, effort: 5 }).toBuffer()).toString("base64"));
  if (folder.endsWith("wide")) await save(`${folder}/${name}.webp`, (await drawn.resize(width).webp({ quality: coarse, alphaQuality: 60 }).toBuffer()).toString("base64"));
}
if (asked("winter")) {
  await page.evaluate(layWinter, { name: profile.name, cards: all });
  for (const [front, { slug }] of projects.entries()) {
    for (const [folder, measures] of Object.entries(WINTER)) {
      const drawn = sharp(Buffer.from(await page.evaluate((put) => window.drawWinter(put), { front, ...measures }), "base64"));
      await saveBoth(`public/table/winter/${folder}`, slug, drawn, [36, 56]);
    }
  }
}
for (const look of Object.keys(looks).filter(asked)) {
  await page.evaluate(layLook, { name: profile.name, cards: all, look });
  for (const [front, { slug }] of projects.entries()) {
    // Their cards are small on a phone, so the wide picture does for every screen.
    for (const [folder, measures] of [["wide", TABLE.wide]]) {
      const drawn = sharp(Buffer.from(await page.evaluate((put) => window.drawLook(put), { front, ...measures }), "base64"));
      // Hardly any browser needs both the picture and the older kind of file, so those can be smaller.
      await saveBoth(`public/table/${look}/${folder}`, slug, drawn, [40, 54, 1300]);
    }
  }
}
for (const look of ["table", "christmas"].filter(asked)) {
  // The crystal layer and lights go on separately, just as they do on the live table.
  const ruby = look === "christmas", root = ruby ? "public/table/christmas" : "public/table";
  for (const [front, { slug }] of projects.entries()) {
    for (const [folder, measures] of Object.entries(TABLE)) {
      const drawn = sharp(Buffer.from(await page.evaluate(stillTable, { front, ruby, ...measures }), "base64"));
      await save(`${root}/${folder}/${slug}.avif`, (await drawn.avif({ quality: 43, effort: 6 }).toBuffer()).toString("base64"));
      // For browsers that can't read those. On a phone the page cuts out the middle of it.
      if (folder === "wide") await save(`${root}/wide/${slug}.webp`, (await drawn.webp({ quality: 58 }).toBuffer()).toString("base64"));
    }
  }
}
if (asked("machinery")) {
  const [table, preview] = await page.evaluate(drawMachine, { name: profile.name, cards: all, title: ["Behind the", "machinery"], width: 820 });
  const drawn = sharp(Buffer.from(table, "base64"));
  await save("public/machinery.avif", (await drawn.avif({ quality: 44, effort: 6 }).toBuffer()).toString("base64"));
  await save("public/machinery.webp", (await drawn.resize(984).webp({ quality: 58 }).toBuffer()).toString("base64"));
  await save("app/machinery/opengraph-image.jpg", preview);
}
if (asked("resume")) {
  // The PDF keeps JPEGs as they are, and would make anything else much bigger.
  await save("public/resume/table.jpg", await page.evaluate(drawBanner, { width: 550, height: 215, card: { x: 356, y: 90, width: 94 } }));
  for (const { slug } of resumeData.projects) {
    await save(`public/resume/${slug}.jpg`, (await sharp(path.join(ROOT, `public/cards/${slug}.webp`)).resize(180).jpeg({ quality: 84 }).toBuffer()).toString("base64"));
  }
}
if (asked("preview")) {
  await save("app/opengraph-image.jpg", await page.evaluate(drawPreview, {
    name: profile.name, line: ["I build software for", "things that get lost", "between people."], width: 1200, height: 630, card: { x: 920, y: 262, width: 224 },
  }));
}
await browser.close();
