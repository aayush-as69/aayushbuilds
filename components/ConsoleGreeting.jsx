"use client";

import { useEffect } from "react";
import { profile } from "@/data/site";

// A hello for anyone who opens the browser console, printed once per visit.
export default function ConsoleGreeting() {
  useEffect(() => {
    if (window.greeted) return;
    window.greeted = true;
    console.log("%cHave a question for me?", "font: italic 26px Georgia, serif; color: #566c50;");
    console.log(`I like people who check the source, so here it is.\n\nSource  ${profile.github}/aayushbuilds\nRules   lib/rules (what the homepage tools run)\nSay hi  ${profile.email}`);
  }, []);
  return null;
}
