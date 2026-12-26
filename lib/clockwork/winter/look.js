import { clamp } from "../math.js";
import { KINDS } from "./living.js";
import { WinterRenderer } from "./renderer.js";
import { compose, faces as shown, facing, glassFor, onCard, pieces } from "./scene.js";
import { createWeather } from "./weather.js";

const MAP = [32, 45]; // the size of the map of where a card has been warmed
const FROZEN = 0.76, THAWED = 0.30;
const PUFF = 0.35; // seconds between two looks at how the snow has grown

function load(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

// Everything about the table that only winter has. Every card is frozen until it comes to the front, where it thaws and
// what is on it begins to move. `still` is for people who asked for less motion, and for pictures.
export async function createWinter({ canvas, cards, still = false, options, flakes, onCrack = () => {} }) {
  const renderer = new WinterRenderer(canvas, options);
  const frost = load("/editions/winter/frost.webp");
  frost.catch(() => {});
  const small = Math.min(innerWidth, innerHeight) < 600;
  const weather = createWeather(flakes ?? (small ? { inside: 120, spare: 220, outside: 90 } : { inside: 200, spare: 380, outside: 200 }));
  const life = cards.map(() => ({ since: 0, clock: 0, cold: FROZEN }));
  const heat = new Map();
  let last = null, wait = 0, grown = 0, sky = 0, snowing = true, hand = null;

  // A storm runs its course even where the snow has been turned off.
  const quiet = () => still || (!snowing && !weather.storm);
  // The cards as they stood in the last picture.
  const standing = () => shown({ ...last.scene, eye: [0, 6, 28], key: [0, 1, 0] });

  // One step of everything that isn't the table turning. Says whether there is anything to see.
  function step(seconds, { front, forward, spin }) {
    weather.step(seconds, { spin, moving: !quiet() });
    const { storm } = weather;
    let busy = !quiet();
    life.forEach((card, i) => {
      const awake = i === front && forward[i] > 0.95 && storm < 0.45;
      const before = card.since;
      card.since = awake ? card.since + (quiet() ? 9 : seconds) : Math.max(0, Math.min(card.since, 1.5) - seconds * 2.8);
      // FlowForge's gears break the ice.
      if (before < 0.35 && card.since >= 0.35 && !quiet() && KINDS.indexOf(cards[i].slug) === 0) onCrack();
      if (card.since) card.clock = quiet() ? 2.2 : card.clock + seconds;
      const wanted = (awake && card.since > 0.25 ? THAWED : FROZEN) + 0.22 * Math.min(1, storm);
      card.cold += (wanted - card.cold) * (quiet() ? 1 : 1 - Math.exp(-seconds * (wanted < card.cold ? 1.5 : 2.6)));
      if (before !== card.since && !quiet()) busy = true;
    });
    // The frost under a hand that stays where it is melts as far as it goes, and grows back once the hand has gone.
    for (const [index, map] of heat) {
      const here = hand?.index === index ? hand.at : null, melts = 1 - Math.exp(-seconds * 5), freezes = 1 - Math.exp(-seconds / 1.5);
      let most = 0, moved = 0;
      for (let i = 0; i < map.warm.length; i += 1) {
        const was = map.warm[i], wanted = here ? 1.15 * nearness(i, here) : 0;
        map.warm[i] += (wanted - was) * (wanted > was ? melts : freezes);
        most = Math.max(most, map.warm[i]);
        moved = Math.max(moved, Math.abs(map.warm[i] - was));
      }
      if (moved > 0.0015) { map.changed = true; busy = true; }
      if (most < 0.02) { map.warm.fill(0); map.changed = true; if (map.gone) heat.delete(index); map.gone = true; busy = true; } else map.gone = false;
    }
    // A turning table shakes a little snow off its cards.
    if (!quiet() && Math.abs(spin) > 0.7 && last) for (const { index, model } of standing()) {
      if (Math.random() < weather.snow.cards[index] * Math.abs(spin) * seconds * 5) weather.shed(model, 1, 0.8);
    }
    wait += seconds;
    return busy;
  }

  // How near one square of the map is to a place on the card, from 0 to 1.
  function nearness(i, [u, v]) {
    const dx = ((i % MAP[0]) + 0.5) / MAP[0] - u, dy = ((Math.floor(i / MAP[0]) + 0.5) / MAP[1] - v) * 1.4;
    return Math.exp(-(dx * dx + dy * dy) / 0.026);
  }

  // Someone's pointer or finger passes over a card, and the frost gives way under it.
  function warm(index, at) {
    if (still) return;
    const map = heat.get(index) ?? { warm: new Float32Array(MAP[0] * MAP[1]), bytes: new Uint8Array(MAP[0] * MAP[1]), texture: null };
    heat.set(index, map);
    for (let i = 0; i < map.warm.length; i += 1) map.warm[i] = Math.min(1.15, map.warm[i] + nearness(i, at) * 0.28);
    map.changed = true;
  }

  // Draws one picture. `box` is where the table is and `band` the whole picture, in the page's pixels. `calm` counts the
  // pictures since the table last moved, and `pixels` and `ratio` say how finely to draw the table and the rest.
  function draw({ groups, state, forward, faces, signature, card, box, band, fade, pixels, ratio, calm, resting = false, shift = [0, 0], room, quiet: words, bare }) {
    renderer.layers(Math.round(box.width * pixels), Math.round(box.height * pixels));
    const size = [Math.round(band.width * ratio), Math.round(band.height * ratio)];
    if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;
    const glass = glassFor(room);
    weather.fit(glass);

    // The table itself only has to be drawn again when it moves, a few times more to smooth its edges, and now and then
    // while the snow on it grows.
    const { snow } = weather, tall = snow.table * 2 + snow.cards.reduce((sum, high) => sum + high, 0) / 3;
    const scene = { turn: state.turn, forward, lift: state.lift, lean: state.lean, card, width: box.width, height: box.height };
    const puff = resting && wait > PUFF && Math.abs(tall - grown) > 0.012;
    if (!resting || puff) {
      if (puff) wait = 0;
      grown = tall;
      renderer.paint(
        compose(groups, { ...scene, card: { ...card, x: card.x + shift[0] / pixels, y: card.y + shift[1] / pixels }, signature, snow, glass, fade, pixels, ground: [0, 0, 0] }),
        { share: resting ? 0.34 : 1 / Math.max(1, calm), seed: Math.max(1, calm), shadows: !resting && calm < 2 },
      );
    }

    const { storm, time } = weather, look = facing(scene), view = look.view;
    // The whole globe trembles when it is shaken.
    const tremble = still ? 0 : clamp((storm - 0.55) * 1.6) * 5.5, at = [Math.sin(time * 97) * tremble, Math.cos(time * 83) * tremble * 0.55];
    const sheet = { x: Math.round((box.x + at[0]) * ratio), y: Math.round((box.y + at[1]) * ratio), width: Math.round(box.width * ratio), height: Math.round(box.height * ratio), finer: pixels / ratio, ratio };
    const zoom = look.zoom * ratio;
    last = { scene, sheet, view, zoom, ratio };
    const visible = shown({ ...scene, eye: look.eye, key: [-0.471, 0.659, 0.584] }).map((each) => {
      const map = heat.get(each.index), own = life[each.index];
      if (map?.changed) {
        for (let i = 0; i < map.warm.length; i += 1) map.bytes[i] = Math.min(255, map.warm[i] * 255);
        map.texture = renderer.warmth(map.bytes, ...MAP, map.texture ?? undefined);
        map.changed = false;
      }
      return { ...each, picture: faces[each.index], warmth: map?.texture, since: own.since, clock: own.clock, cold: own.cold, kind: KINDS.indexOf(cards[each.index].slug) };
    });
    sky += 1;
    renderer.show({
      band: size, sheet, time, shine: Math.min(1, storm), gale: weather.gale, fresh: sky % 3 === 1, faces: visible, look: { ...look, zoom }, glass,
      card: { x: sheet.x + card.x * ratio, y: sheet.y + card.y * ratio }, weather: weather.air,
      flakes: bare ? null : weather.place({ view, sheet, size, zoom, ratio, words }), bare,
    });
  }

  return {
    renderer, weather, pieces, step, draw,
    async ready() { renderer.frost = renderer.plain(await frost); },
    // [x, y] is on the table's own picture. The card under it is known already.
    touch(index, spot) {
      if (!last) return;
      const model = standing().find((each) => each.index === index)?.model, at = model && onCard(last.scene, model, spot);
      hand = at ? { index, at } : null;
      if (at) warm(index, at);
    },
    // The hand is gone, and the frost comes back.
    leave() { hand = null; },
    // [x, y] and the speed are on the whole picture, in the page's pixels.
    gust(x, y, vx, vy) { if (last && !quiet()) weather.gust(x * last.ratio, y * last.ratio, vx * last.ratio, vy * last.ratio, last); },
    // A flurry off the card that is coming forward.
    flurry(index, count = 34) {
      if (!last || quiet()) return;
      const model = standing().find((each) => each.index === index)?.model;
      if (model) weather.shed(model, count);
    },
    spill(box, count) { if (!quiet()) weather.spill(box, count); },
    shake(force) { if (!still) weather.shake(force); },
    snowing(next) { snowing = next; },
    life,
  };
}
