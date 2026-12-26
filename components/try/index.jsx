"use client";

import dynamic from "next/dynamic";

// One small decision from each project, to try on its page. They run in the browser with made-up examples.
const TRIES = {
  flowforge: dynamic(() => import("./FlowForge")), annsetu: dynamic(() => import("./AnnSetu")), handover: dynamic(() => import("./Handover")), briefready: dynamic(() => import("./BriefReady")),
  brandguard: dynamic(() => import("./BrandGuard")), maskchat: dynamic(() => import("./MaskChat")), terrasync: dynamic(() => import("./TerraSync")), mentiq: dynamic(() => import("./Mentiq")),
  exceptionpilot: dynamic(() => import("./ExceptionPilot")), "bharatcode-atlas": dynamic(() => import("./BharatCodeAtlas")), voiceops: dynamic(() => import("./VoiceOps")), meetloop: dynamic(() => import("./Meetloop")),
};

export default function Try({ slug }) {
  const Example = TRIES[slug];
  return <Example />;
}
