import { outlines, sight, within } from "./scene.js";

// The two flat canvases of a look: one behind the table, as large as the top of the page, and one in front of it. Both are
// drawn on in the page's pixels, measured from the corner of the table's own picture, which is as large as `seat`.
// `flat` says that the table is only a picture.
export function createAir({ own, behind, before, seat, still, small, flat = false }) {
  const papers = [[behind, own.behind], [before, own.before]].filter(([, draw]) => draw).map(([canvas, draw]) => ({ canvas, draw, paper: canvas.getContext("2d") })).filter(({ paper }) => paper);
  const began = performance.now();

  function draw({ card, turn, front, lift, lean = [0, 0], quiet = [] }) {
    const box = seat.getBoundingClientRect(), band = behind.getBoundingClientRect();
    if (!papers.length || !box.width) return;
    const options = { width: box.width, height: box.height, card, lean, turn, front, lift }, left = band.left - box.left, top = band.top - box.top;
    let shapes = null;
    const view = {
      width: box.width, height: box.height, card, turn, front, still, small, flat, time: (performance.now() - began) / 1000,
      band: { x: left, y: top, width: band.width, height: band.height },
      quiet: quiet.map(([x0, y0, x1, y1]) => [x0 + left, y0 + top, x1 + left, y1 + top]),
      at: sight(options),
      // The outlines of the twelve cards, furthest first: { index, corners, far }.
      get cards() { return (shapes ??= outlines(options).sort((a, b) => b.far - a.far)); },
      hidden({ x, y, far }) { return this.cards.some((shape) => shape.far < far - 0.2 && within(shape, x, y)); },
    };
    for (const { canvas, paper, draw: paint } of papers) {
      const place = canvas === behind ? band : box;
      // A very large window gets a coarser canvas, and so does a browser without 3D, so that nothing slows down.
      const ratio = Math.min(flat ? 1.25 : 2, devicePixelRatio, Math.sqrt(2.6e6 / (place.width * place.height)));
      const size = [Math.round(place.width * ratio), Math.round(place.height * ratio)];
      if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;
      paper.setTransform(1, 0, 0, 1, 0, 0);
      paper.clearRect(0, 0, ...size);
      paper.setTransform(ratio, 0, 0, ratio, (box.left - place.left) * ratio, (box.top - place.top) * ratio);
      paper.save();
      paint(paper, view);
      paper.restore();
    }
  }
  return { draw };
}
