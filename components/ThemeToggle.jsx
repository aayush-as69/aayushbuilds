"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState("light");

  function show(next) {
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "light");
    // Other open tabs follow.
    const follow = ({ key, newValue }) => { if (key === "ab:theme" || key === null) show(newValue === "dark" ? "dark" : "light"); };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    show(next);
    try {
      localStorage.setItem("ab:theme", next);
    } catch {
      // Theme changes still work when storage is unavailable.
    }
  }

  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="round-button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" />
          </>
        ) : (
          <path d="M20.7 14.2A8.9 8.9 0 0 1 9.8 3.3 9 9 0 1 0 20.7 14.2Z" />
        )}
      </svg>
    </button>
  );
}
