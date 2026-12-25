// Claims made on this site, each with the line in a public repository that backs it up.
// Commits are pinned so the links keep pointing at the same text. `npm run check:evidence`
// downloads every file and fails if a quote is not on its line.
const repositories = {
  flowforge: { project: "FlowForge", repo: "FlowForge", commit: "c02679e2d28e4e1211c659b53508a132b9c6522f" },
  annsetu: { project: "AnnSetu", repo: "AnnSetu", commit: "7b016e454cc06fd937521da37d324f20897f777e" },
  handover: { project: "Handover", repo: "Handover", commit: "dd2927c4410338cb6d5798283fad8ed6d3f741a7" },
  briefready: { project: "BriefReady", repo: "BriefReady", commit: "23af8730e639be699b94a092da561a95f13f04a8" },
  brandguard: { project: "BrandGuard", repo: "BrandGuard", commit: "cc0afedf9feea2f97bb608173fc71edbcc47c390" },
  maskchat: { project: "MaskChat", repo: "MaskChat-MERN", commit: "4f8bd64ad31723af740fb565723bbaeb4608f323" },
  terrasync: { project: "TerraSync", repo: "terrasync", commit: "f14a5899c5261bc9759caab373a55f97e2656de7" },
  mentiq: { project: "Mentiq", repo: "mentiq", commit: "be425cf2417b3b74e5d7fce0ead26501a347b516" },
  exceptionpilot: { project: "ExceptionPilot", repo: "exceptionpilot", commit: "fb00bc23b0d9b3564ca3e0e6e29e275f5715f9c8" },
  "bharatcode-atlas": { project: "BharatCode Atlas", repo: "BharatCode-Atlas", commit: "e1bdbd296d12154a2cc64247d45467902bc0bd8b" },
  voiceops: { project: "VoiceOps", repo: "voiceops-zentromart", commit: "72f63b2c3df0a6a6771fb3ca7e85c11f97b251a1" },
  meetloop: { project: "Meetloop", repo: "meet-loop", commit: "bd14755e62405277b1ec775a78b249b4486ff92c" },
};

export function sourceUrl({ slug, path, line, to }) {
  const { repo, commit } = repositories[slug];
  return `https://github.com/aayush-as69/${repo}/blob/${commit}/${path}${path.endsWith(".md") ? "?plain=1" : ""}#L${line}${to ? `-L${to}` : ""}`;
}

export function rawUrl({ slug, path }) {
  const { repo, commit } = repositories[slug];
  return `https://raw.githubusercontent.com/aayush-as69/${repo}/${commit}/${path}`;
}

// `home` marks the claims shown on the homepage.
export const evidence = [
  {
    slug: "flowforge", home: true,
    claim: "FlowForge can’t pay a vendor by itself.",
    quote: "destructive tools (e.g. `accounting.release_payment`) are never granted",
    path: "README.md", line: 108,
  },
  {
    slug: "flowforge",
    claim: "Two orders placed at once can’t overspend the same budget.",
    quote: "takes the cost centre's row lock",
    path: "backend/app/integrations/native.py", line: 120,
  },
  {
    slug: "flowforge",
    claim: "The limits behind each decision are settings, so they can be changed without touching the code.",
    quote: "Thresholds are configuration (policy rows), never constants buried in UI or step code.",
    path: "backend/app/decisions/engine.py", line: 8,
  },
  {
    slug: "annsetu", home: true,
    claim: "AnnSetu’s 280 automated tests pass against a real PostgreSQL database.",
    quote: "passed 280 tests in 29 files against disposable PostgreSQL",
    path: "docs/TESTING.md", line: 7,
  },
  {
    slug: "annsetu", home: true,
    claim: "In that team of four, I worked on the backend and infrastructure.",
    quote: "| Aayush Singh | Backend and infrastructure |",
    path: "README.md", line: 229,
  },
  {
    slug: "annsetu",
    claim: "The same meals are never promised to two shelters.",
    quote: "Meals are row-locked so they are never promised twice.",
    path: "README.md", line: 59,
  },
  {
    slug: "annsetu",
    claim: "A local load test with 50 simulated users made 6,081 requests and none failed.",
    quote: "| 50 | 6,081 | 0 | 5,171 / 5,171 |",
    path: "loadtest/README.md", line: 77,
  },
  {
    slug: "handover", home: true,
    claim: "Handover never lets an AI model decide how far a claim can be trusted.",
    quote: "Labels (never set by a model).",
    path: "app/verify.py", line: 3,
  },
  {
    slug: "handover", home: true,
    claim: "Without an AI model, Handover finds only 8 of the 17 facts in its test set.",
    quote: "| **all** | 17 | 8 | 47% |",
    path: "docs/quality/rules-baseline.md", line: 10,
  },
  {
    slug: "briefready", home: true,
    claim: "BriefReady passes all 693 of its checks, on made-up client messages.",
    quote: "**693 of 693 checks pass** across 74 synthetic requests and 8 client replies.",
    path: "docs/evaluation.md", line: 5,
  },
  {
    slug: "briefready",
    claim: "If a quote doesn’t hold up, the point is marked unclear or dropped.",
    quote: "Failed Confirmed items are demoted to Unclear (quote still exact) or discarded; nothing is ever promoted.",
    path: "briefready/verifier.py", line: 6,
  },
  {
    slug: "brandguard", home: true,
    claim: "Nobody can approve their own work in BrandGuard.",
    quote: 'raise Forbidden("You cannot approve your own content")',
    path: "brandguard/workflow.py", line: 671,
  },
  {
    slug: "brandguard",
    claim: "I built BrandGuard on my own.",
    quote: "The project was developed by **Aayush Singh**.",
    path: "README.md", line: 513,
  },
  {
    slug: "voiceops", home: true,
    claim: "VoiceOps answered all 52 practice questions, the same ones I tuned it on, once it could read the store’s documents.",
    quote: "| Step 2: RAG, same 52 questions | 52/52 · 100% |",
    path: "README.md", line: 55,
  },
  {
    slug: "voiceops",
    claim: "Without those documents, the same model got 11 of them right.",
    quote: "| Step 1: LLM only, no documents (52 practice questions) | 11/52 · 21.1% |",
    path: "README.md", line: 54,
  },
  {
    slug: "maskchat",
    claim: "MaskChat keeps students anonymous and blocks contact details in messages.",
    quote: "Stable anonymous aliases; contact details are blocked in chat, notes, forum and reports",
    path: "README.md", line: 32,
  },
  {
    slug: "terrasync",
    claim: "TerraSync sets its AI budget aside before every call, so usage can’t run away.",
    quote: "with per-citizen and global hourly AI budgets reserved in MySQL before each call",
    path: "README.md", line: 71,
  },
  {
    slug: "mentiq",
    claim: "Mentiq runs on the student’s own computer and needs no account.",
    quote: "No account, no login, no cloud.",
    path: "README.md", line: 5,
  },
  {
    slug: "exceptionpilot",
    claim: "ExceptionPilot’s audit history can’t be edited or deleted from the app.",
    quote: "An append-only PostgreSQL trigger prevents ordinary application-level deletion or mutation of audit rows.",
    path: "docs/database.md", line: 54,
  },
  {
    slug: "bharatcode-atlas",
    claim: "BharatCode Atlas covers 294 hackathon projects.",
    quote: "project (294 at the last sync)",
    path: "README.md", line: 44,
  },
  {
    slug: "meetloop",
    claim: "Clicking “post” twice in Meetloop doesn’t create two GitHub issues.",
    quote: "Posting is idempotent and safe against double-clicks.",
    path: "README.md", line: 49,
  },
];

// The claims a page shows, with everything the browser needs to check them.
export function claims(wanted = () => true) {
  return evidence.filter(wanted).map((item) => ({
    ...item, project: repositories[item.slug].project, raw: rawUrl(item), source: sourceUrl(item),
  }));
}
