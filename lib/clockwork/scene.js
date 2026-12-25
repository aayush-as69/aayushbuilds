import { box, identity, lookAt, multiply, perspective, point, turnY, unit } from "./math.js";
import { Mesh } from "./mesh.js";
import * as cards from "./objects/cards.js";
import * as table from "./objects/table.js";

const NEAR = 6, FAR = 70;
const LAMP = unit([-0.50, 0.70, 0.62]);
const FILL = unit([0.78, 0.18, 0.60]);

// Builds one piece at a time with a pause after each, so the page can still answer to scrolling and taps.
export async function buildScene() {
  const mesh = new Mesh();
  const groups = {};
  const pieces = { top: table.buildTop, foot: table.buildFoot, crank: table.buildCrank };
  for (const [name, build] of Object.entries(pieces)) {
    groups[name] = mesh.group(() => build(mesh));
    await new Promise((resolve) => { setTimeout(resolve); });
  }
  groups.card = cards.build(mesh);
  return { mesh, groups };
}

// The reader always looks at the middle of the front card, which fills the place given for it in `card`:
// its middle and its width. `lean` is how far they lean to the side and up, from -1 to 1.
const DISTANCE = 20.5;
function camera({ width, height, card, lean = [0, 0] }) {
  const pitch = 0.205 + lean[1] * 0.07, yaw = lean[0] * 0.16;
  const eye = [
    cards.FRONT[0] + Math.sin(yaw) * Math.cos(pitch) * DISTANCE,
    cards.FRONT[1] + Math.sin(pitch) * DISTANCE,
    cards.FRONT[2] + Math.cos(yaw) * Math.cos(pitch) * DISTANCE,
  ];
  const zoom = (card.width * DISTANCE) / cards.WIDE;
  return { zoom, eye, view: multiply(perspective({ zoom, near: NEAR, far: FAR, width, height, at: [card.x, card.y] }), lookAt(eye, cards.FRONT)) };
}

const lampView = multiply(box(15, 1, 60), lookAt([LAMP[0] * 30, LAMP[1] * 30, LAMP[2] * 30], [0, 1, 0]));

// Everything the renderer needs for one picture.
export function compose(groups, { turn, forward, risen, lift, faces, reverse, signature, lean, card, fade, width, height, pixels, ground }) {
  const { zoom, eye, view } = camera({ width, height, card, lean });
  const turned = turnY(-turn);
  const solid = [
    { ...groups.top, model: turned, picture: signature },
    { ...groups.foot, model: identity() },
    { ...groups.crank, model: table.crankAt(turn) },
    ...cards.pose(groups.card, turned, { forward, risen, lift, faces, reverse }),
  ];
  return {
    solid, view, eye, lamp: lampView, key: LAMP, fill: FILL,
    spacing: 2.5 * pixels,
    lens: [NEAR, FAR, 1 / (zoom * pixels), pixels],
    glow: [card.x / width, 1 - (card.y - card.width * 0.35) / height],
    ground, fade,
  };
}

// Which card is under a point on the picture, or null.
export function pick({ width, height, card, lean, turn, front }, [x, y]) {
  const { view } = camera({ width, height, card, lean });
  const table = turnY(-turn);
  let found = null, nearest = Infinity;
  for (let i = 0; i < cards.COUNT; i += 1) {
    const foot = cards.footAt(table, i, i === front ? 1 : 0);
    const corners = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([side, up]) => {
      const p = point(foot, [(side * cards.WIDE) / 2, up * cards.TALL + 0.16, 0]);
      const w = view[3] * p[0] + view[7] * p[1] + view[11] * p[2] + view[15];
      const [a, b] = point(view, p);
      return [((a / w) * 0.5 + 0.5) * width, (0.5 - (b / w) * 0.5) * height, w];
    });
    const turns = corners.map(([ax, ay], k) => { const [bx, by] = corners[(k + 1) % 4]; return Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax)); });
    const depth = corners.reduce((sum, corner) => sum + corner[2], 0);
    if (Math.abs(turns.reduce((sum, side) => sum + side, 0)) === 4 && depth < nearest) [found, nearest] = [i, depth];
  }
  return found;
}
