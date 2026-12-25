"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { choiceOf, editionAt, labels, untilMidnight } from "@/data/editions";
import { play } from "@/lib/sound";
import styles from "./Editions.module.css";

const Editions = createContext(null);
const KEY = "ab:edition";
const SNOW = "ab:snowfall";
export const useEdition = () => useContext(Editions);

export function EditionProvider({ children }) {
  const [settings, setSettings] = useState({ choice: "auto", edition: "classic", today: "classic" });
  const [snowing, setSnowing] = useState(true);
  const current = useRef("auto");

  function apply(choice) {
    current.current = choice;
    const now = Date.now(), edition = editionAt(now, choice);
    document.documentElement.dataset.edition = edition;
    setSettings({ choice, edition, today: editionAt(now) });
  }

  useEffect(() => {
    let timer;
    function refresh() {
      clearTimeout(timer);
      apply(current.current);
      timer = setTimeout(refresh, untilMidnight(Date.now()) + 10);
    }
    function sync(event) {
      if (event.key === KEY || event.key === null) apply(choiceOf(event.newValue));
      if (event.key === SNOW || event.key === null) setSnowing(event.newValue !== "paused");
    }
    try {
      current.current = choiceOf(localStorage.getItem(KEY));
      setSnowing(localStorage.getItem(SNOW) !== "paused");
    } catch { /* Private browsing */ }
    refresh();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  function choose(choice) {
    apply(choice);
    try { localStorage.setItem(KEY, choice); } catch { /* The selection still lasts for this visit. */ }
  }

  function toggleSnow() {
    setSnowing(!snowing);
    try { localStorage.setItem(SNOW, snowing ? "paused" : "falling"); } catch { /* Session only */ }
  }
  return <Editions.Provider value={{ ...settings, choose, snowing, toggleSnow }}>{children}</Editions.Provider>;
}

export function CloseButton({ dialog }) {
  return (
    <button className={styles.close} type="button" onClick={() => dialog.current.close()} aria-label="Close">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="m4 4 12 12M4 16 16 4" />
      </svg>
    </button>
  );
}

export function EditionPicker() {
  const { choice, edition, today, choose, snowing, toggleSnow } = useEdition();
  const dialog = useRef(null);
  const [opened, setOpened] = useState(false);

  function pick(key) {
    choose(key);
    dialog.current.close();
    if (key !== choice) play("page");
  }

  function show() {
    setOpened(true);
    dialog.current.showModal();
    dialog.current.querySelector('[aria-pressed="true"]').focus();
  }

  return (
    <div className={`${styles.picker} needs-script`}>
      <button type="button" className={styles.trigger} aria-haspopup="dialog" onClick={show}
        aria-label={`Seasonal editions, ${labels[edition]}`} title="Choose a seasonal edition">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 2c1 7 2 8 9 10-7 1-8 3-9 10-1-7-2-9-9-10 7-2 8-3 9-10Z" />
          <path d="M19 1v6m-3-3h6m-2 13v5m-2.5-2.5h5" />
        </svg>
        <span>Editions</span>
      </button>
      <dialog className={styles.dialog} ref={dialog} aria-labelledby="editions-title" onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}>
        <div className={styles.box}>
          <CloseButton dialog={dialog} />
          <h2 id="editions-title">Seasonal editions</h2>
          <p>Choose a look for the card table. Automatic follows the calendar in India.</p>
          <div className={styles.choices}>
            {Object.entries(labels).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={key === choice} data-option={key} onClick={() => pick(key)}>
                {key === "auto" ? <span className={styles.today}>Today · {labels[today]}</span> :
                  <span aria-hidden="true" className={styles.mini}>
                    {opened && <span className={styles.art} />}
                  </span>}
                <strong>{label}</strong>
              </button>
            ))}
          </div>
          {(edition === "christmas" || edition === "winter") && (
            <button type="button" className={styles.snow} role="switch" aria-checked={snowing} onClick={toggleSnow}>
              Animate snowfall
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
