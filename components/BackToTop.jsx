"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "auto" })}
      aria-label="Back to top"
      className="no-print fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-mute shadow-panel transition-colors duration-150 hover:border-accent-border hover:text-accent"
    >
      <ArrowUp size={17} aria-hidden="true" />
    </button>
  );
}
