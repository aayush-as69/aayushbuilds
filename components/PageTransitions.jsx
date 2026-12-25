"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const NAME = "project-card";

// Opening a case study carries the project's card across to the next page. Browsers without
// view transitions, and people who prefer less motion, just get the normal navigation.
export default function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef(null);

  useEffect(() => { arrived.current?.(); }, [pathname]);

  useEffect(() => {
    function open(event) {
      const link = event.target.closest?.('a[href^="/projects/"]');
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const { pathname: target } = new URL(link.href);
      if (target === location.pathname) return;
      event.preventDefault();

      const slug = target.split("/")[2];
      const card = [...document.querySelectorAll(`[data-card="${CSS.escape(slug)}"]`)].find((element) => {
        const { top, bottom, width } = element.getBoundingClientRect();
        return width && bottom > 0 && top < innerHeight;
      });
      const current = [...document.querySelectorAll("[data-card]")].find((element) => element.style.viewTransitionName === NAME);
      if (current) current.style.viewTransitionName = "none";
      if (card) card.style.viewTransitionName = NAME;

      document.startViewTransition(() => new Promise((resolve) => {
        arrived.current = resolve;
        setTimeout(resolve, 600);
        router.push(target);
      })).finished.finally(() => { if (card) card.style.viewTransitionName = ""; });
    }

    // Capture, so this runs before Next's own link handler, which skips prevented clicks.
    document.addEventListener("click", open, true);
    return () => document.removeEventListener("click", open, true);
  }, [router]);

  return null;
}
