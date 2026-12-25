"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import { descriptions, numeral } from "@/data/cards";
import { questions } from "@/data/questions";
import styles from "./ProductEditions.module.css";

const tools = new Set(questions.map(({ slug }) => slug));

// Outlives the component, so coming back from a case study finds the deck where it was left.
let lastActive = null;

export default function ProductEditions({ products }) {
  const [active, setActive] = useState(lastActive ?? 0);
  const [deal, setDeal] = useState(lastActive === null ? "waiting" : "done");
  const stage = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const current = products[active];
  const count = products.length;

  useEffect(() => { lastActive = active; }, [active]);

  useEffect(() => {
    // The first paint is over by now, so fetch the cards still waiting behind the front one.
    for (const image of stage.current.querySelectorAll("img")) image.loading = "eager";
    let timer;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      setDeal((state) => (state === "done" ? state : "dealing"));
      timer = setTimeout(() => setDeal("done"), 900);
    }, { threshold: 0.4 });
    seen.observe(stage.current);
    return () => { seen.disconnect(); clearTimeout(timer); };
  }, []);

  const frontCard = () => stage.current.querySelector("[aria-pressed=true]");

  function turn(steps, pace) {
    const front = frontCard();
    front.removeAttribute("data-lit");
    stage.current.dataset.pace = pace;
    if (steps && pace === "turn") {
      // The front card moves aside before it tucks in behind the next one.
      front.dataset.aside = steps > 0 ? "left" : "right";
      setTimeout(() => { delete front.dataset.aside; }, 150);
    }
    setActive((active + steps + count) % count);
  }

  function grab(event) {
    if (event.button || (drag.current && !event.isPrimary)) return;
    dragged.current = false;
    drag.current = {
      id: event.pointerId, width: frontCard().offsetWidth, speed: 0,
      x: event.clientX, y: event.clientY, lastX: event.clientX, lastTime: event.timeStamp,
    };
  }

  function move(event) {
    const held = drag.current;
    if (!held) return light(event);
    if (event.pointerId !== held.id) return;
    // The button was let go somewhere the deck couldn't see.
    if (event.pointerType === "mouse" && !event.buttons) return release(event);

    if (!held.card) {
      const dx = Math.abs(event.clientX - held.x);
      if (dx < 6 || dx < Math.abs(event.clientY - held.y)) return;
      // Pick the card up wherever it is, even halfway through a turn.
      held.card = frontCard();
      const { e, f } = new DOMMatrix(getComputedStyle(held.card).transform);
      held.x = event.clientX - e;
      held.y = event.clientY - f;
      held.card.removeAttribute("data-lit");
      delete held.card.dataset.aside;
      stage.current.dataset.held = "";
      stage.current.setPointerCapture(event.pointerId);
      dragged.current = true;
    }

    const elapsed = event.timeStamp - held.lastTime;
    if (elapsed > 0) {
      held.speed = 0.4 * held.speed + 0.6 * (event.clientX - held.lastX) / elapsed;
      held.lastX = event.clientX;
      held.lastTime = event.timeStamp;
    }
    const pull = (event.clientX - held.x) / held.width;
    for (const card of stage.current.querySelectorAll("button")) {
      card.style.setProperty("--shift", Math.max(-0.9, Math.min(0.9, pull * 0.8)));
    }
    held.card.style.setProperty("--pull", pull);
    held.card.style.setProperty("--drop", `${event.clientY - held.y}px`);
  }

  function release(event) {
    const held = drag.current;
    if (!held || event.pointerId !== held.id) return;
    drag.current = null;
    const dropped = event.type === "pointerup";
    const pull = (event.clientX - held.x) / held.width;
    if (!held.card && (!dropped || Math.abs(pull) < 0.1)) return;

    dragged.current = true;
    delete stage.current.dataset.held;
    for (const card of stage.current.querySelectorAll("button")) {
      for (const name of ["--shift", "--pull", "--drop"]) card.style.removeProperty(name);
    }
    // Add on how far the card would coast, so a quick flick counts as much as a long pull.
    const speed = event.timeStamp - held.lastTime < 90 ? held.speed : 0;
    const reach = pull + (speed * 150) / held.width;
    const turned = dropped && Math.abs(reach) > 0.28 && reach * pull > 0;
    turn(turned ? -Math.sign(pull) : 0, turned && Math.abs(pull) < 0.45 ? "turn" : "settle");
  }

  function light(event) {
    if (event.pointerType !== "mouse") return;
    const front = frontCard();
    const box = front.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    front.toggleAttribute("data-lit", Math.abs(x) < 0.5 && Math.abs(y) < 0.5);
    front.style.setProperty("--light-x", x);
    front.style.setProperty("--light-y", y);
  }

  // Clicks from a keyboard have no detail. They move the deck too, but with less ceremony.
  const pace = (event) => (event.detail ? "turn" : "key");

  return (
    <section id="collection" className={styles.deck} aria-label="Project card collection">
      <header className={styles.heading}><h2>Project collection</h2><Link href="/projects">View all projects</Link></header>
      <div ref={stage} className={styles.stage} data-deal={deal} role="group" aria-label="Project cards"
        onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
        onPointerLeave={() => frontCard().removeAttribute("data-lit")}
        onClickCapture={(event) => {
          // Older browsers still send the click after a drag to whatever is under the pointer.
          if (!dragged.current || !event.detail) return;
          event.preventDefault();
          event.stopPropagation();
        }}>
        {products.map(({ name, slug }, index) => {
          let slot = (index - active + count) % count;
          if (slot > count / 2) slot -= count;
          const far = Math.abs(slot);
          if (far > (deal === "done" ? 3 : 2)) return null;
          return <button key={slug} type="button" className={styles.card} data-far={far} data-card={slot === 0 ? slug : undefined}
            aria-pressed={slot === 0} onClick={(event) => slot && turn(slot, pace(event))}
            style={{ "--slot": slot, "--far": far }}>
            <span className={styles.face}><Engraving slug={slug} name={name} number={numeral(index + 1)} /></span>
          </button>;
        })}
        {/* Lets a click or tap open the front card. Keyboards and screen readers get the link below. */}
        <Link className={styles.open} href={`/projects/${current.slug}`} tabIndex={-1} aria-hidden="true"
          onMouseDown={(event) => event.preventDefault()} />
      </div>
      <div className={styles.info}>
        <button type="button" aria-label="Previous project" onClick={(event) => turn(-1, pace(event))}><Arrow direction="left" /></button>
        <p aria-live="polite">{descriptions[current.slug] || current.summary}</p>
        <div className={styles.links}>
          <Link href={`/projects/${current.slug}`} aria-label={`Read case study for ${current.name}`}>Read case study</Link>
          {tools.has(current.slug) && <a href={`#${current.slug}`} aria-label={`Try it: ${current.name}`}>Try it <Arrow direction="down" /></a>}
        </div>
        <button type="button" aria-label="Next project" onClick={(event) => turn(1, pace(event))}><Arrow direction="right" /></button>
      </div>
    </section>
  );
}
