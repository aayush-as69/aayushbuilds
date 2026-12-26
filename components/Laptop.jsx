"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useEdition } from "@/components/Editions";
import SoundToggle from "@/components/SoundToggle";
import { looks } from "@/data/looks";
import { opened } from "@/lib/screens/opened";
import { isMuted, listen, setSound } from "@/lib/sound";
import styles from "./Laptop.module.css";

// The picture of a project's laptop, with a screen that acts out what the project does in four steps, named by
// `titles`. The picture itself comes in as `children`, so it is there before and without any of this. With `shuts`,
// the laptop is shut until someone reaches it. A `seasonal` one stands in the season's colour. In winter that is the blue of
// the night, and there is frost on its screen that melts once the laptop is open.
const thawed = new Set();

export default function Laptop({ slug, name, titles, shuts = false, seasonal = false, children, ...rest }) {
  const root = useRef(null);
  const lid = useRef(null);
  const canvas = useRef(null);
  const seat = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [arrivesShut] = useState(() => shuts && !opened.has(slug));
  const { edition } = useEdition();
  const winter = edition === "winter" && seasonal;
  const tile = !seasonal ? null : winter ? "#0f2444" : looks[edition]?.tile;
  const [melted, setMelted] = useState(() => thawed.has(slug));
  const muted = useSyncExternalStore(listen, isMuted, () => false);
  const names = titles.join("\n");

  useEffect(() => {
    let left = false;
    // Without it there is still the picture.
    seat.current = import("@/lib/screens/theatre")
      .then(({ enter }) => (left ? null : enter({ root: root.current, lid: lid.current, canvas: canvas.current, slug, titles: names.split("\n"), tell: setPlaying })))
      .catch(() => null);
    const mine = seat.current;
    return () => { left = true; mine.then((laptop) => laptop?.leave()); };
  }, [slug, names]);

  useEffect(() => {
    if (!winter || melted) return undefined;
    const box = root.current;
    let seen = false;
    const look = () => { if (seen && !box.dataset.lid) { thawed.add(slug); setMelted(true); } };
    const eye = new IntersectionObserver(([{ intersectionRatio }]) => { seen = intersectionRatio > 0.5; look(); }, { threshold: [0, 0.51] });
    const lifted = new MutationObserver(look);
    eye.observe(box);
    lifted.observe(box, { attributeFilter: ["data-lid"] });
    return () => { eye.disconnect(); lifted.disconnect(); };
  }, [winter, melted, slug]);

  async function press() {
    // Sound has to be asked for within the tap itself. Whoever has switched it off doesn't get it.
    if (!playing && !muted) setSound(true);
    const laptop = await seat.current;
    if (playing) laptop?.stop(); else laptop?.play();
  }

  return (
    <div {...rest} ref={root} className={styles.laptop} data-picture={slug} data-tinted={tile ? "" : undefined} style={tile ? { "--tile": tile } : undefined} data-lid={arrivesShut ? "shut" : undefined}>
      <div className={styles.scene}>
        {children}
        {/* The colour is laid over everything but the screen, which keeps its own. */}
        {tile && <span className={styles.shot} style={{ backgroundImage: `url("/laptops/small/${slug}.webp")` }} aria-hidden="true" />}
        <canvas ref={canvas} className={styles.screen} aria-hidden="true" />
        {winter && <span className={styles.frost} data-melted={melted || undefined} aria-hidden="true" />}
        <span ref={lid} className={styles.lid} aria-hidden="true" />
      </div>
      <div className={styles.buttons}>
        <button type="button" className={styles.play} aria-label={playing ? `Stop ${name}` : `Play ${name}${muted ? "" : " with sound"}`} onClick={press}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle className={styles.track} cx="24" cy="24" r="21.5" />
            <circle className={styles.played} cx="24" cy="24" r="21.5" pathLength="1" />
            <path d={playing ? "M17.5 17.5h13v13h-13z" : "M19 15.5v17l14-8.5z"} />
          </svg>
        </button>
        <SoundToggle className={styles.sound} />
      </div>
    </div>
  );
}
