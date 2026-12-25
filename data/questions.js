import { sourceUrl } from "./evidence.js";

// The five main projects, each introduced by the question it answers.
export const questions = [
  {
    slug: "flowforge",
    question: "Who approved this purchase?",
    about: "FlowForge takes a purchase from a plain-English request to a matched invoice. AI can gather the details, but fixed limits decide how far it may go alone.",
    rule: { path: "backend/app/decisions/engine.py", line: 71, to: 154 },
  },
  {
    slug: "annsetu",
    question: "Where can this food go tonight?",
    about: "AnnSetu finds shelters for food left over from weddings and events while it’s still safe to eat. Four of us built it, and I worked on the backend and infrastructure.",
    rule: { path: "src/lib/engine/matching.js", line: 49, to: 203 },
  },
  {
    slug: "handover",
    question: "Where did that decision come from?",
    about: "When someone new takes over a project, the reasons behind it are scattered across notes and chats. Handover keeps every claim beside the quote that backs it, and checks that the quote is real.",
    rule: { path: "app/verify.py", line: 52, to: 192 },
  },
  {
    slug: "briefready",
    question: "What did the client actually say?",
    about: "BriefReady separates what a client has settled from what’s still vague. It turns the gaps into questions instead of filling them with guesses.",
    rule: { path: "briefready/lexicon.py", line: 24, to: 201 },
  },
  {
    slug: "brandguard",
    question: "Which brand rule did this break?",
    about: "BrandGuard reviews campaign copy and artwork against a brand’s own guidelines. Every finding names its rule, and someone other than the author has to approve.",
    rule: { path: "brandguard/engine.py", line: 295, to: 487 },
  },
].map((item) => ({ ...item, ruleUrl: sourceUrl({ slug: item.slug, ...item.rule }) }));
