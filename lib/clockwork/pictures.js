// The flat things in the scene, drawn on canvases first: the face and back of each card, and the name on the table.

const GREEN = "#0e2f26", GOLD = "#c8a667", PALE = "#f3dbab";

function sheet(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  return canvas;
}

// Older browsers get square corners.
const outline = (ctx, ...box) => (ctx.roundRect ? ctx.roundRect(...box) : ctx.rect(...box));

function load(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image, () => null);
}

// The same layout as components/Engraving, in thousandths of the card's width.
export async function cardFace({ slug, name, numeral, roman }) {
  const art = await load(`/cards/${slug}.webp`);
  return sheet(512, 717, (ctx, width, height) => {
    const part = width / 1000;
    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 15 * part;
    ctx.beginPath();
    outline(ctx, 8 * part, 8 * part, width - 16 * part, height - 16 * part, 52 * part);
    ctx.stroke();
    ctx.lineWidth = 5 * part;
    ctx.beginPath();
    outline(ctx, 38 * part, 38 * part, width - 76 * part, height - 76 * part, 36 * part);
    ctx.stroke();
    if (art) ctx.drawImage(art, 78 * part, 248 * part, 844 * part, 844 * part);
    ctx.fillStyle = PALE;
    ctx.textAlign = "center";
    ctx.font = `${84 * part}px ${roman}`;
    ctx.fillText(numeral, width / 2, 152 * part);
    ctx.fillRect(84 * part, 1180 * part, 832 * part, 4 * part);
    ctx.font = `${104 * part}px ${roman}`;
    ctx.fillText(name, width / 2, 1290 * part, 830 * part);
  });
}

export async function cardBack(file = "/cards/back.svg") {
  const art = await load(file);
  return sheet(512, 717, (ctx, width, height) => {
    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 0, width, height);
    if (art) ctx.drawImage(art, 0, 0, width, height);
  });
}

// The name on the side of the table. One stretch of it, which is repeated once for every card.
export function signature({ name, roman }) {
  return sheet(1024, 160, (ctx, width, height) => {
    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = GOLD;
    for (const y of [20, height - 24]) ctx.fillRect(0, y, width, 4);
    ctx.fillStyle = PALE;
    ctx.textAlign = "center";
    ctx.font = `74px ${roman}`;
    ctx.fillText([...name.toUpperCase()].join("\u2009"), width / 2, height / 2 + 25);
    // Half a star at each end, so there is a whole one between one name and the next.
    for (const x of [0, width]) {
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const reach = i % 2 ? 7 : 26, angle = (i * Math.PI) / 4;
        ctx.lineTo(x + Math.sin(angle) * reach, height / 2 + Math.cos(angle) * reach);
      }
      ctx.fill();
    }
  });
}
