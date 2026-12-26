"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useEdition } from "@/components/Editions";
import { ActButton, Near } from "@/components/Look";
import SeasonalArt, { Crystal, NewYear } from "@/components/SeasonalArt";
import ShakeGlobe from "@/components/Winter";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import Gear from "@/components/Gear";
import { narrowOn, numeral } from "@/data/cards";
import { looks } from "@/data/looks";
import { learn, play } from "@/lib/sound";
import { useStill } from "@/lib/still";
import styles from "./Collection.module.css";

// These outlive the component, so coming back from a project finds the table where it was left.
let lastActive = 0;
let greeted = false;
let arrived = false;

// The project cards on their table. Everyone gets a picture of it first, and it stays where a browser can't do
// better. Where it can, the same table is then drawn live in exactly the same place, and can be turned by hand.
export default function Collection({ cards, signature }) {
  const { edition, snowing } = useEdition();
  const winter = edition === "winter", still = useStill();
  const christmas = edition === "christmas";
  const look = looks[edition];
  const folder = edition === "classic" ? "/table/" : `/table/${edition}/`;
  const kind = winter || look ? edition : "table"; // each of these is drawn in its own way
  const [active, setActive] = useState(lastActive);
  const [alone, setAlone] = useState(false); // is a look turning the table by itself?
  const [view, setView] = useState("picture");
  const [pictures, setPictures] = useState([lastActive]); // the one on show, after the one it fades in over
  const drawings = useRef(null);
  const canvas = useRef(null);
  const surface = useRef(null);
  const front = useRef(null);
  const over = useRef(null);
  const stage = useRef(null);
  const globe = useRef(null); // what makes it snow in winter, on the live table or on its picture
  const flat = useRef(null); // what moves around the picture of the table in one of the looks
  const swipe = useRef(null);
  const falling = useRef(snowing), mounted = useRef(false);
  const current = cards[active];

  useEffect(() => { falling.current = snowing; }, [snowing]);

  // A shared link can ask for one of the projects.
  useEffect(() => {
    if (arrived) return;
    arrived = true;
    const asked = new URLSearchParams(location.search).get("project"), index = cards.findIndex(({ slug }) => slug === asked);
    if (index > 0) setActive(index);
  }, [cards]);

  useEffect(() => {
    if (active !== lastActive) {
      const sound = { christmas: "bell", winter: "glass" }[edition] ?? looks[edition]?.turn;
      if (sound) play(sound);
    }
    lastActive = active;
    if (stage.current) stage.current.turnTo(active);
    else if (flat.current) flat.current.turnTo(active);
    else if (mounted.current) globe.current?.flurry?.();
    mounted.current = true;
  }, [active, edition]);

  useEffect(() => {
    if (view === "table" || pictures.at(-1) === active) return undefined;
    let left = false;
    // The same size and kind of file that the browser chose for the one on show.
    const { currentSrc } = drawings.current.querySelector("picture:last-child img") ?? {};
    if (!currentSrc) return undefined;
    const next = Object.assign(new Image(), { src: currentSrc.replace(/[\w-]+(?=\.\w+$)/, cards[active].slug) });
    const swap = () => next.decode().catch((trouble) => { if (!next.naturalWidth) throw trouble; }).then(() => { if (!left) setPictures([pictures.at(-1), active]); });
    // Without a connection the last picture stays, and the new one comes once there is one again.
    const again = () => { next.src += ""; swap().catch(() => {}); };
    swap().catch(() => { if (!left) window.addEventListener("online", again, { once: true }); });
    return () => { left = true; window.removeEventListener("online", again); };
  }, [active, cards, pictures, view, folder]);

  useEffect(() => {
    let left = false;
    const wide = matchMedia("(min-width: 1000px)");

    // In winter the table is drawn on the whole night sky, and the canvas only marks where it goes.
    const band = surface.current.closest(".band"), seat = canvas.current, middlemost = front.current;
    const night = winter ? band.querySelector("[data-air]") : null;
    const words = band.querySelector("h1");
    let beside = null; // how far the words reach, measured once for each size of the window

    function place() {
      const card = middlemost.getBoundingClientRect(), box = seat.getBoundingClientRect(), middle = card.left + card.width / 2;
      const size = { x: middle - box.left, y: card.top + card.height / 2 - box.top, width: card.width };
      const at = innerWidth * 10_000 + innerHeight;
      if (kind !== "table" && beside?.at !== at) {
        const range = document.createRange(), sky = band.getBoundingClientRect();
        range.selectNodeContents(words);
        beside = {
          at,
          right: wide.matches ? Math.max(...Array.from(range.getClientRects(), (line) => line.right)) + 40 : 10,
          // Whatever moves is fainter behind anything that is there to be read.
          quiet: Array.from(band.querySelectorAll("h1, p"), (text) => {
            const { left, top, right, bottom } = text.getBoundingClientRect();
            return [left - sky.left - 6, top - sky.top - 4, right - sky.left + 6, bottom - sky.top + 4];
          }),
        };
      }
      // Fades out under the words beside it, and under the caption.
      if (!winter) return { card: size, fade: wide.matches ? [Math.min(0.24, 190 / box.width), 0, 0.1, 0.34] : [0, 0, 0.05, 0.36], quiet: beside?.quiet };
      // The glass takes up the room there is, which the 3D scene wants in its own units.
      const free = Math.min(middle - beside.right, document.documentElement.clientWidth - middle - 10);
      // On a phone it is no larger than on the picture, so that it stays clear of the buttons above it.
      const across = Math.min(free / card.width, wide.matches ? 9 : innerWidth < 560 ? 1.67 : 1.72);
      return { card: size, fade: [wide.matches ? Math.min(0.16, 140 / box.width) : 0, 0, 0, 0.3], room: (across - 0.045) / 0.2254, quiet: beside.quiet };
    }

    // Lets a look turn the table by itself.
    const onward = (steps) => { setAlone(true); setActive((was) => (was + steps) % cards.length); };
    const pick = (index) => { setAlone(false); setActive(index); };

    // The look's own file, with what moves in it. `picture` says that the table itself is only a picture.
    async function dress(picture) {
      if (!look) return {};
      const [file, { createAir }] = await Promise.all([import(`@/lib/clockwork/looks/${kind}.js`), import("@/lib/clockwork/air")]);
      const small = Math.min(innerWidth, innerHeight) < 600, own = file.live({ cards, still, small, play, onward, flat: picture });
      learn(file.sounds);
      return { look: file, own, air: createAir({ own, behind: band.querySelector("[data-behind]"), before: over.current, seat, still, small, flat: picture }) };
    }

    async function open() {
      const [{ createStage }, dressed] = await Promise.all([import("@/lib/clockwork/stage"), dress(false)]);
      if (left) return;
      const made = await createStage({
        ...dressed, canvas: night ?? seat, seat, winter, snowing: falling.current, surface: surface.current, front: () => lastActive, still, greet: !greeted, place,
        cards: cards.map(({ slug, name }, index) => ({ slug, name, numeral: numeral(index + 1) })),
        name: signature,
        roman: getComputedStyle(document.documentElement).getPropertyValue("--font-card"),
        onTurn: pick,
        onTick: () => play("tick"),
        onCrack: () => play("crack"),
        onLost() { stage.current = globe.current = null; setView("picture"); },
      });
      if (left) return made.stop();
      stage.current = made;
      globe.current = made.globe;
      greeted = true;
      made.turnTo(lastActive);
      setView("table");
    }

    // Without 3D graphics the picture simply stays. What is around it still moves, and in winter it snows on it.
    async function picture() {
      if (left || kind === "table") return;
      if (look) {
        const [{ createFlat }, { own, air }] = await Promise.all([import("@/lib/clockwork/flat"), dress(true)]);
        if (!left) flat.current = createFlat({ own, air, seat, surface: surface.current, place, front: () => lastActive });
        return;
      }
      const { createPlain } = await import("@/lib/clockwork/winter/plain");
      if (!left) globe.current = createPlain({ canvas: band.querySelector("[data-flakes]"), seat, place, still, front: () => lastActive, snowing: falling.current });
    }
    const tryOpening = () => { open().catch(picture).catch(() => {}); };
    const start = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
    const waiting = start(tryOpening, { timeout: 1500 });
    const drawn = night ?? seat;
    drawn.addEventListener("webglcontextrestored", tryOpening);
    return () => {
      left = true;
      window.cancelIdleCallback?.(waiting);
      drawn.removeEventListener("webglcontextrestored", tryOpening);
      stage.current?.stop();
      globe.current?.stop?.();
      flat.current?.stop();
      stage.current = globe.current = flat.current = null;
      setView("picture");
    };
  }, [cards, signature, winter, look, kind, still]);

  // By hand, which a look that turns the table by itself gives way to.
  function turn(steps) {
    (stage.current ?? flat.current)?.steered();
    setAlone(false);
    setActive((active + steps + cards.length) % cards.length);
  }

  // The picture can be turned as well, by a swipe or by a click beside the front card. The live table does this itself.
  const swiping = {
    onPointerDown({ button, clientX: x, clientY: y }) { swipe.current = stage.current || button ? null : { x, y }; },
    onPointerUp({ clientX, clientY }) {
      const from = swipe.current;
      if (!from) return;
      const across = clientX - from.x;
      from.turned = Math.abs(across) > 32 && Math.abs(across) > Math.abs(clientY - from.y);
      if (from.turned) turn(across < 0 ? 1 : -1);
    },
    onPointerCancel() { swipe.current = null; },
    // The click that ends a swipe isn't a click on a card.
    onClickCapture(event) {
      if (!swipe.current?.turned) return;
      swipe.current = null;
      event.preventDefault();
      event.stopPropagation();
    },
    onClick(event) {
      if (stage.current || event.target !== surface.current) return;
      const { left, width } = front.current.getBoundingClientRect();
      turn(event.clientX < left + width / 2 ? -1 : 1);
    },
  };

  const words = <p aria-live={alone ? "off" : "polite"}><Link href={`/projects/${current.slug}`}>{current.name}</Link> <span>{current.tagline}</span></p>;
  return (
    <section className={styles.collection} data-view={view} aria-label="Project cards">
      {look && <Near key={edition} />}
      <div ref={drawings} className={styles.pictures} data-winter={winter || undefined} data-christmas={christmas || undefined} data-look={look ? edition : undefined} aria-hidden="true">
        {pictures.map((index) => {
          const { slug } = cards[index];
          return (
            <picture key={folder + slug}>
              {!look && <source type="image/avif" media={narrowOn(edition)} srcSet={`${folder}narrow/${slug}.avif`} />}
              <source type="image/avif" srcSet={`${folder}wide/${slug}.avif`} />
              {/* Lazy, so that a picture hidden by the season is never fetched. The layout asks for the right one early. */}
              <img src={`${folder}wide/${slug}.webp`} alt="" loading="lazy" fetchPriority="high" />
            </picture>
          );
        })}
      </div>
      {/* A canvas that was drawn on once can't be started again, so every new beginning gets a new one. */}
      <canvas key={`${kind}-${still}`} ref={canvas} className={styles.canvas} aria-hidden="true" />
      {look && <canvas key={`over-${edition}`} ref={over} className={styles.over} aria-hidden="true" />}
      <div className={styles.tray}>
        <div ref={surface} className={styles.surface} {...swiping}>
          {christmas && <Crystal stage={stage} view={view} />}
          <SeasonalArt edition={edition} active={active} />
          {/* Unseen, but it marks the front card's place, and it's what travels to the next page. */}
          <div ref={front} className={styles.front} data-card={current.slug} aria-hidden="true">
            <Engraving slug={current.slug} name={current.name} number={numeral(active + 1)} />
          </div>
          {/* Lets a click or tap open the front card. Keyboards and screen readers get the link below. */}
          <Link className={styles.open} href={`/projects/${current.slug}`} tabIndex={-1} aria-hidden="true" draggable={false} />
        </div>
        <div className={styles.caption}>
          <button type="button" className={styles.arrow} aria-label="Previous project" onClick={() => turn(-1)}><Arrow direction="left" /></button>
          {winter && <ShakeGlobe globe={globe} />}
          {look && <ActButton look={look} onPress={() => (stage.current ?? flat.current)?.act()} />}
          {!winter && !look && words}
          <button type="button" className={styles.arrow} aria-label="Next project" onClick={() => turn(1)}><Arrow direction="right" /></button>
          {(winter || look) && words}
        </div>
        {edition === "new-year" && <NewYear />}
        <Link className={styles.inside} href="/machinery"><Gear /> See how this table works</Link>
      </div>
    </section>
  );
}
