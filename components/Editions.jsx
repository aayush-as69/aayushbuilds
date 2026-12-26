"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { choiceOf, editionAt, labels, seasonsAfter, untilMidnight } from "@/data/editions";
import { looks } from "@/data/looks";
import { play } from "@/lib/sound";
import styles from "./Editions.module.css";

const Editions = createContext(null);
const KEY = "ab:edition";
const SNOW = "ab:snowfall";
export const useEdition = () => useContext(Editions);

// The look that the address asks for, if there is one. It counts for this visit only.
function askedFor() {
  const asked = new URLSearchParams(location.search).get("edition");
  return Object.hasOwn(labels, asked) ? asked : null;
}

// Only the green enamel changes. The alpha row is zero for brass (R >= G), preserving the metal and lettering.
export function EnamelFilter({ id, tint: [r, g, b] }) {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix values={`${1-r} ${r} 0 0 0  ${-g} ${1+g} 0 0 0  ${-b} ${b} 1 0 0  -13 13 0 0 0`} />
        <feComposite in2="SourceGraphic" operator="atop" />
      </filter>
    </svg>
  );
}

// The tint that turns the green of the laptops' tiles, #0e2f26, into another colour.
const GREEN = [0x0e, 0x2f, 0x26];
export const tintTo = (colour) => GREEN.map((part, i) => (parseInt(colour.slice(1 + i * 2, 3 + i * 2), 16) - part) / (GREEN[1] - GREEN[0]));

export function EditionProvider({ children }) {
  const [settings, setSettings] = useState({ choice: "auto", edition: "classic", today: "classic" });
  const [snowing, setSnowing] = useState(true);
  const current = useRef("auto");
  const pathname = usePathname();

  function apply(choice) {
    current.current = choice;
    const now = Date.now(), edition = editionAt(now, choice);
    document.documentElement.dataset.edition = edition;
    // Winter and the looks in data/looks.js have a button of their own under the cards.
    document.documentElement.toggleAttribute("data-act", edition === "winter" || edition in looks);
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
      current.current = askedFor() ?? choiceOf(localStorage.getItem(KEY));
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

  // Links from one page of the site to another can ask as well. Before the page is painted, so that no other look is seen.
  useLayoutEffect(() => {
    const asked = askedFor();
    if (asked && asked !== current.current) apply(asked);
  }, [pathname]);

  function choose(choice) {
    apply(choice);
    try { localStorage.setItem(KEY, choice); } catch { /* The selection still lasts for this visit. */ }
    // From here on, loading the page again shows this choice and not the shared one.
    const address = new URL(location.href);
    if (!address.searchParams.has("edition")) return;
    address.searchParams.delete("edition");
    history.replaceState(null, "", address);
  }

  function toggleSnow() {
    setSnowing(!snowing);
    try { localStorage.setItem(SNOW, snowing ? "paused" : "falling"); } catch { /* Session only */ }
  }
  return (
    <Editions.Provider value={{ ...settings, choose, snowing, toggleSnow }}>
      {/* The project card travels from the table to its own page and appears again in the previous/next links. */}
      {settings.edition === "christmas" && <EnamelFilter id="ruby" tint={[3.95, -1.08, -.08]} />}
      {children}
    </Editions.Provider>
  );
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

// A link that opens the page in this look, with the project that is in front now. Phones offer their own way to share it.
function ShareButton({ edition }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const project = document.querySelector("[data-view] [data-card]")?.dataset.card, url = `${location.origin}/?edition=${edition}${project ? `&project=${project}` : ""}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: document.title, url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* Someone changed their mind, or the browser doesn't allow it. */ }
  }
  return (
    <>
      <button type="button" className={styles.share} onClick={share}>{copied ? "Link copied" : `Share the ${labels[edition]} look`}</button>
      <span className="unseen" role="status">{copied ? "Link copied" : ""}</span>
    </>
  );
}

export function EditionPicker() {
  const { choice, edition, today, choose, snowing, toggleSnow } = useEdition();
  const dialog = useRef(null);
  const [opened, setOpened] = useState(null); // when each look comes next, worked out when the menu is opened
  const pathname = usePathname();

  // An open menu would lock the next page, where it can't even be seen.
  useEffect(() => { dialog.current.close(); }, [pathname]);

  function pick(key) {
    choose(key);
    dialog.current.close();
    if (key !== choice) play("page");
  }

  function show() {
    setOpened(seasonsAfter(Date.now()));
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
                <strong>{label}{opened?.[key] && <small>{opened[key]}</small>}</strong>
              </button>
            ))}
          </div>
          <ShareButton edition={edition} />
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
