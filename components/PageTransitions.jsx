"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

// Opening a project carries its card or its picture across to the next page. Browsers without
// view transitions, and people who prefer less motion, just get the normal navigation.
const KINDS = ["card", "picture"];

const visible = (element) => {
  const { top, bottom, width } = element.getBoundingClientRect();
  return width && bottom > 0 && top < innerHeight;
};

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

      const slug = CSS.escape(target.split("/")[2]);
      const leaving = KINDS.flatMap((kind) => {
        const all = [...document.querySelectorAll(`[data-${kind}]`)];
        const mine = link.querySelector(`[data-${kind}="${slug}"]`) ?? all.find((element) => element.matches(`[data-${kind}="${slug}"]`) && visible(element));
        for (const element of all) if (element.style.viewTransitionName) element.style.viewTransitionName = "none";
        if (!mine) return [];
        mine.style.viewTransitionName = `project-${kind}`;
        mine.dataset.leaving = "";
        return [mine];
      });

      document.startViewTransition(() => new Promise((resolve) => {
        arrived.current = resolve;
        setTimeout(resolve, 600);
        router.push(target);
      })).finished.finally(() => {
        for (const element of leaving) { element.style.viewTransitionName = ""; delete element.dataset.leaving; }
      });
    }

    // Capture, so this runs before Next's own link handler, which skips prevented clicks.
    document.addEventListener("click", open, true);
    return () => document.removeEventListener("click", open, true);
  }, [router]);

  return null;
}
