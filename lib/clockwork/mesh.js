import { add, chain, dot, identity, times, unit } from "./math.js";

// What each vertex carries: position (3), normal (3), hatch (2), picture (2), material and part.
// Hatch says where the engraved lines run: one line for every step of its first number, and a second set
// across them in the shadows for its second. Picture is the vertex's place on a picture, if it has one.
export const STRIDE = 12;

export const BRASS = 0, STEEL = 1, PICTURE = 2, ENAMEL = 3, DIAL = 4, SCREEN = 5;
export const SNOW = 6, ICE = 7; // only in winter

const CREASE = Math.cos(0.62);

export class Mesh {
  constructor() {
    this.vertices = [];
    this.triangles = [];
    this.matrix = identity();
    this.material = BRASS;
    this.part = 0;
  }

  // Everything drawn inside `draw` is placed by these matrices first.
  at(matrices, draw) {
    const before = this.matrix;
    this.matrix = chain(before, ...matrices);
    draw();
    this.matrix = before;
    return this;
  }

  // Start a new part. Parts get a drawn line where they meet.
  use(material) {
    this.material = material;
    this.part = (this.part + 1) % 250;
    return this;
  }

  // Remember which triangles were added by `draw`, so they can move on their own.
  group(draw) {
    const start = this.triangles.length;
    draw();
    return { start, count: this.triangles.length - start };
  }

  // Written out in full because it runs tens of thousands of times.
  vertex([x, y, z], [i, j, k], a = 0, b = 0, u = 0, v = 0) {
    const m = this.matrix;
    const nx = m[0] * i + m[4] * j + m[8] * k, ny = m[1] * i + m[5] * j + m[9] * k, nz = m[2] * i + m[6] * j + m[10] * k;
    const size = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    this.vertices.push(
      m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14],
      nx * size, ny * size, nz * size, a, b, u, v, this.material, this.part,
    );
    return this.vertices.length / STRIDE - 1;
  }

  quad(a, b, c, d) {
    this.triangles.push(a, b, c, a, c, d);
  }

  // A flat four-sided face.
  face(corners, normal, hatch) {
    this.quad(...corners.map((corner) => this.vertex(corner, normal, ...hatch(corner))));
  }

  // A box with its edges planed off, so they catch the light.
  box(width, height, depth, bevel = 0.04) {
    const half = [width / 2, height / 2, depth / 2];
    const inner = half.map((side) => side - bevel);
    const set = (...pairs) => { const p = [0, 0, 0]; for (const [axis, value] of pairs) p[axis] = value; return p; };
    for (let axis = 0; axis < 3; axis += 1) {
      const a = (axis + 1) % 3, b = (axis + 2) % 3;
      const line = axis === 1 ? 2 : 1;
      const along = 3 - axis - line;
      for (const side of [-1, 1]) {
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => set([axis, side * half[axis]], [a, i * inner[a]], [b, j * inner[b]]));
        this.face(corners, set([axis, side]), (p) => [p[line], p[along]]);
        for (const other of [-1, 1]) {
          this.face(
            [[0, -1], [0, 1], [1, 1], [1, -1]].map(([k, j]) => (k
              ? set([axis, side * inner[axis]], [a, other * half[a]], [b, j * inner[b]])
              : set([axis, side * half[axis]], [a, other * inner[a]], [b, j * inner[b]]))),
            unit(set([axis, side], [a, other])), () => [0, 0],
          );
        }
      }
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const normal = unit([x, y, z]);
      this.triangles.push(
        this.vertex([x * half[0], y * inner[1], z * inner[2]], normal),
        this.vertex([x * inner[0], y * half[1], z * inner[2]], normal),
        this.vertex([x * inner[0], y * inner[1], z * half[2]], normal),
      );
    }
    return this;
  }

  // Turn a profile of [radius, height] points round the upright axis. Go up the outside: start at the bottom.
  // `wraps` is how many times a picture goes round it, with the first one in the middle of the front.
  lathe(profile, { sides = 48, upright = false, wraps = 0 } = {}) {
    const normals = profile.slice(1).map(([r, y], i) => unit([y - profile[i][1], profile[i][0] - r, 0]));
    const total = profile.slice(1).reduce((sum, [r, y], i) => sum + Math.hypot(r - profile[i][0], y - profile[i][1]), 0);
    let length = 0;
    normals.forEach((normal, i) => {
      const [r0, y0] = profile[i], [r1, y1] = profile[i + 1];
      const step = Math.hypot(r1 - r0, y1 - y0);
      const smooth = (other) => (other && dot(normal, other) > CREASE ? unit(add(normal, other)) : normal);
      const ends = [[r0, y0, smooth(normals[i - 1]), length], [r1, y1, smooth(normals[i + 1]), length + step]];
      length += step;
      const around = Math.max(r0, r1);
      const rows = ends.map(([r, y, n, along]) => Array.from({ length: sides + 1 }, (_, k) => {
        const angle = (Math.PI * 2 * k) / sides;
        const s = Math.sin(angle), c = Math.cos(angle);
        const hatch = [along, angle * around];
        return this.vertex([r * s, y, r * c], [n[0] * s, n[1], n[0] * c], ...(upright ? hatch.reverse() : hatch), 0.5 + (wraps * k) / sides, 1 - along / total);
      }));
      for (let k = 0; k < sides; k += 1) this.quad(rows[0][k], rows[0][k + 1], rows[1][k + 1], rows[1][k]);
    });
    return this;
  }

  // Cut a shape out of a sheet. The outline and the hole are lists of [x, y] with the same length; without a
  // hole the shape must be one you can see all of from its middle. The sheet lies in x and y, from z0 to z1.
  sheet(outline, hole, z0, z1, { bevel = 0.03, hatch = ([x, y]) => [y, x] } = {}) {
    const count = outline.length;
    const middle = times(outline.reduce((sum, [x, y]) => add(sum, [x, y, 0]), [0, 0, 0]), 1 / count);
    const inside = hole || outline.map(() => middle);
    const wrap = (list, i) => list[(i + count) % count];
    // Which way is out at each corner, averaged over the two sides that meet there.
    const outward = (list, i) => {
      const sides = [[wrap(list, i - 1), list[i]], [list[i], wrap(list, i + 1)]].map(([a, b]) => unit([b[1] - a[1], a[0] - b[0], 0]));
      return sides;
    };
    const area = outline.reduce((sum, p, i) => { const q = wrap(outline, i + 1); return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
    const spin = Math.sign(area);

    for (const [z, facing] of [[z0, -1], [z1, 1]]) {
      const ring = (list, inset, way) => list.map((p, i) => {
        const [a, b] = outward(list, i);
        const n = unit(add(a, b));
        const q = [p[0] - n[0] * inset * spin * way, p[1] - n[1] * inset * spin * way];
        return this.vertex([q[0], q[1], z], [0, 0, facing], ...hatch(q));
      });
      const outer = ring(outline, bevel, 1);
      const inner = hole ? ring(hole, bevel, -1) : inside.map((p) => this.vertex([p[0], p[1], z], [0, 0, facing], ...hatch(p)));
      for (let i = 0; i < count; i += 1) this.quad(outer[i], outer[(i + 1) % count], inner[(i + 1) % count], inner[i]);
    }

    for (const [list, way] of hole ? [[outline, 1], [hole, -1]] : [[outline, 1]]) {
      let length = 0;
      for (let i = 0; i < count; i += 1) {
        const a = list[i], b = wrap(list, i + 1);
        const step = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (step < 1e-6) continue;
        const flat = times(outward(list, i)[1], spin * way);
        const blend = (corner) => {
          const other = times(outward(list, (corner + count) % count)[corner === i ? 0 : 1], spin * way);
          return dot(flat, other) > CREASE ? unit(add(flat, other)) : flat;
        };
        const ends = [[a, blend(i), length], [b, blend((i + 1) % count === i ? i : i + 1), length + step]];
        length += step;
        const rim = (inset, z, tilt) => ends.map(([p, n, along]) => this.vertex(
          [p[0] - n[0] * inset, p[1] - n[1] * inset, z], tilt ? unit([n[0], n[1], tilt]) : n, tilt ? 0 : along, tilt ? 0 : z,
        ));
        const wall = [...rim(0, z0 + bevel, 0), ...rim(0, z1 - bevel, 0).reverse()];
        this.quad(...wall);
        this.quad(...rim(bevel, z0, -1), ...rim(0, z0 + bevel, -1).reverse());
        this.quad(...rim(bevel, z1, 1), ...rim(0, z1 - bevel, 1).reverse());
      }
    }
    return this;
  }
}

// Outlines for `sheet`.
export function circle(radius, count, cx = 0, cy = 0) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  });
}

export function rounded(width, height, radius, steps = 5) {
  const x = width / 2 - radius, y = height / 2 - radius;
  return [[x, y, 0], [-x, y, 1], [-x, -y, 2], [x, -y, 3]].flatMap(([cx, cy, quarter]) => Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (quarter + i / steps) * (Math.PI / 2);
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  }));
}

export function gear(teeth, root, tip) {
  const pitch = (Math.PI * 2) / teeth;
  // Where each corner of a tooth sits, as a share of one tooth and of its height.
  const corners = [[-0.5, 0], [-0.27, 0], [-0.13, 1], [0.13, 1], [0.27, 0]];
  return Array.from({ length: teeth }, (_, i) => i).flatMap((i) => corners.map(([along, up]) => {
    const angle = (i + along) * pitch;
    const r = root + (tip - root) * up;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  }));
}
