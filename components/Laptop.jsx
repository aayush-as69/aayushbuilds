"use client";

import { useEffect, useRef, useState } from "react";
import SoundToggle from "@/components/SoundToggle";
import { opened } from "@/lib/screens/opened";
import { setSound } from "@/lib/sound";
import styles from "./Laptop.module.css";

// The picture of a project's laptop, with a screen that acts out what the project does in four steps, named by
// `titles`. The picture itself comes in as `children`, so it is there before and without any of this. With `shuts`,
// the laptop is shut until someone reaches it.
export default function Laptop({ slug, name, titles, shuts = false, children, ...rest }) {
  const root = useRef(null);
  const lid = useRef(null);
  const canvas = useRef(null);
  const seat = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [arrivesShut] = useState(() => shuts && !opened.has(slug));

  useEffect(() => {
    let left = false;
    // Without it there is still the picture.
    seat.current = import("@/lib/screens/theatre")
      .then(({ enter }) => (left ? null : enter({ root: root.current, lid: lid.current, canvas: canvas.current, slug, titles, tell: setPlaying })))
      .catch(() => null);
    const mine = seat.current;
    return () => { left = true; mine.then((laptop) => laptop?.leave()); };
  }, [slug, titles]);

  async function press() {
    // Sound has to be asked for within the tap itself.
    if (!playing) setSound(true);
    const laptop = await seat.current;
    if (playing) laptop?.stop(); else laptop?.play();
  }

  return (
    <div {...rest} ref={root} className={styles.laptop} data-picture={slug} data-lid={arrivesShut ? "shut" : undefined}>
      <div className={styles.scene}>
        {children}
        <span ref={lid} className={styles.lid} aria-hidden="true" />
        <canvas ref={canvas} className={styles.screen} aria-hidden="true" />
      </div>
      <div className={styles.buttons}>
        <button type="button" className={styles.play} aria-label={playing ? `Stop ${name}` : `Play ${name} with sound`} onClick={press}>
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
