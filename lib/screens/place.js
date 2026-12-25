// Where the corners of the screen are in every laptop picture, as shares of its width and height: top left, top
// right, bottom right, bottom left. A test compares them with the 3D model the pictures are drawn from.
export const CORNERS = [[0.32679, 0.10984], [0.85366, 0.13409], [0.82726, 0.71038], [0.30051, 0.64124]];

// The CSS transform that lays a flat box of this size onto four corners, given in pixels.
export function layOnto(width, height, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const whole = ax * by - bx * ay, g = (sx * by - bx * sy) / whole, h = (ax * sy - sx * ay) / whole;
  return `matrix3d(${[
    (x1 - x0 + g * x1) / width, (y1 - y0 + g * y1) / width, 0, g / width,
    (x3 - x0 + h * x3) / height, (y3 - y0 + h * y3) / height, 0, h / height,
    0, 0, 1, 0, x0, y0, 0, 1,
  ].join()})`;
}
