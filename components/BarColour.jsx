"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Phones paint their own bar in the colour of the top of the page, which depends on the page, the theme and the look.
export default function BarColour() {
  const pathname = usePathname();
  useEffect(() => {
    const match = () => {
      const paper = getComputedStyle(document.querySelector(".site-header")).getPropertyValue("--paper").trim();
      document.querySelector('meta[name="theme-color"]').content = paper;
    };
    match();
    const changes = new MutationObserver(match);
    changes.observe(document.documentElement, { attributeFilter: ["data-theme", "data-edition"] });
    return () => changes.disconnect();
  }, [pathname]);
  return null;
}
