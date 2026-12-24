// Verified project catalog and engineering case-study data.
// Every metric, deployment URL, architecture boundary, and test count
// reflects the actual GitHub repository state and verified documentation.

export const projects = [
  {
    name: "AnnSetu",
    slug: "annsetu",
    category: "Full-Stack · Food Rescue",
    context: "Team STARTEND (team of four) · Backend and infrastructure · Winter Hacks",
    tagline: "Surplus food, matched to shelters and confirmed on arrival",
    summary:
      "Matches surplus event food with nearby shelters, sends a volunteer once a shelter accepts, and counts only the meals that shelter confirms.",
    problem:
      "Wedding halls cook for the guests they expect, so a banquet can close at 10 PM with trays of good food left over. Placing it means calling shelters with different diets, capacities, and opening hours, finding someone to drive, and checking that the food arrived.",
    solution:
      "Four of us built AnnSetu; I worked on backend and infrastructure. A kitchen describes its surplus, fixed rules screen it, and the matching engine splits the batch between shelters that can take it. A volunteer is sent only after a shelter accepts, and one-time codes confirm both pickup and delivery.",
    description:
      "A Next.js 16 and PostgreSQL food-rescue app with separate workspaces for donors, shelters, volunteers, and operators. Each demo visitor gets a private copy of the fictional data, including a guided 150-meal wedding rescue.",
    highlights: [
      "Screening puts a donation on hold when details are missing or the temperature is out of range; the thresholds are illustrative and labelled that way",
      "Matching rules out shelters on diet, capacity, opening hours, distance, and time left, then scores the rest and stores the reasons with each allocation",
      "Row locks, conditional updates, and database constraints stop the same meal being promised twice, even when matching runs overlap",
      "The donor's code confirms pickup, the volunteer's code confirms delivery, and the shelter records how many meals it accepted or rejected",
      "When a volunteer cancels, the app looks for a replacement straight away and leaves out the person who cancelled",
    ],
    architecture: {
      summary:
        "Next.js 16 App Router app with Drizzle ORM and PostgreSQL, a pure rules engine shared by browser and server, and private evidence files in Amazon S3.",
      pipeline: [
        { stage: "01 Intake", detail: "Typed or dictated details, screened by fixed rules" },
        { stage: "02 Matching", detail: "Exclusions with reasons, weighted score, batch split" },
        { stage: "03 Dispatch", detail: "Shelter accepts first, then a volunteer is assigned" },
        { stage: "04 Handover", detail: "One-time codes, accepted and rejected counts, receipt" },
      ],
      boundaries: [
        "Text and speech intake only pre-fills a draft for the donor to review; it cannot pass food as safe or change stock.",
        "Routes declare their roles and services check ownership again, so anyone outside a donation gets a 404.",
        "Screening runs again before meals are reserved and at pickup, and no food moves until a shelter has accepted it.",
      ],
    },
    decisions: [
      {
        choice: "Reserve the meals, ask the shelter, then send a volunteer",
        rationale:
          "Nobody drives to collect food that may still be declined. An offer left unanswered for 30 minutes expires and its meals go back into matching.",
      },
      {
        choice: "Match with fixed rules and a weighted score",
        rationale:
          "The same inputs always give the same plan, every exclusion has a reason a person can read, and the home page simulator runs the server's own code.",
      },
      {
        choice: "Count a meal only after the shelter confirms it",
        rationale:
          "Donor estimates and confirmed meals are kept apart, so impact totals and monthly statements add up only the food a shelter accepted.",
      },
    ],
    challenges: [
      "A shelter whose open serving window was already full still ranked first, so meals sat unallocated while another shelter needed them. Planning now subtracts what each window has already taken.",
      "Amazon API Gateway rewrites the Host header, so our cross-origin check refused genuine clicks. The first fix trusted the forwarded host; the final one accepts only the exact HTTPS hosts we configure.",
      "The demo began as one shared world, so one visitor's reset changed what everyone saw. Each visitor now gets a private seeded copy, removed after eight unused hours and capped at 200.",
    ],
    security: [
      "scrypt password hashing, with session tokens stored only as SHA-256 hashes and sent in HttpOnly, SameSite=Lax cookies",
      "Six-digit handover codes derived with HMAC rather than stored, single use, valid for 30 minutes, and locked after five attempts",
      "Uploads checked by file signature, capped at 3 MB, and opened only through five-minute signed URLs after a permission check",
      "Origin checks on writes, a nonce-based Content-Security-Policy on signed-in pages, and rate limits shared through PostgreSQL",
    ],
    results: [
      "280 automated tests in 29 files pass against PostgreSQL 16, covering simultaneous claims, replayed codes, expired offers, reassignment, and demo isolation.",
      "The guided demo on Render runs a wedding rescue end to end on fictional data: 150 meals split 90 and 60, one volunteer cancelling, and both deliveries confirmed.",
      "A local k6 run with 50 simulated users completed 6,081 requests with none failed; it measures one machine, not the hosted demo.",
    ],
    future: [
      "Have a food-safety professional review the screening thresholds, and record who approved each policy version.",
      "Turn on WhatsApp alerts once a business number is approved, with SMS as the fallback.",
      "Let volunteers use handover codes on a weak signal and sync when the connection returns.",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "PostgreSQL",
      "Drizzle ORM",
      "JavaScript (JSX-only)",
      "Tailwind CSS",
      "Amazon S3",
      "Amazon API Gateway",
      "Vitest",
      "Playwright",
      "GitHub Actions",
    ],
    status: "Live demo · 280 tests",
    github: "https://github.com/aayush-as69/AnnSetu",
    liveDemo: "https://annsetu-winterhacks.onrender.com",
    shot: "/projects/annsetu.webp",
    shotWidth: 1440,
    shotHeight: 900,
    reflection:
      "The main flow already worked when the code was reviewed on 19 December, and the review still found a full serving window that kept food from other shelters, receipt numbers short enough to collide, and one demo world shared by every visitor. All three fixes have regression tests. Food safety is the part code cannot settle: the thresholds are illustrative, and our roadmap asks for a professional review before any real food moves.",
  },
  {
    name: "Handover",
    slug: "handover",
    category: "AI · Knowledge Transfer",
    context: "Solo build · CodeFrontier Hackathon (Round 2)",
    tagline: "Evidence-backed project knowledge transfer",
    summary:
      "Every claim in a handover links to its source quote, passes mechanical verification, and waits for human approval before release.",
    problem:
      "When a teammate leaves a project, the code stays behind while ownership, rationale, and hidden risks vanish across meeting notes, chat threads, and task boards. Naive LLM summaries smooth over uncertainty and invent rationale that no team member actually wrote.",
    solution:
      "Handover ingests notes, chat exports, task CSVs, and public GitHub repository activity into addressable chunks, extracts structured claims alongside supporting quotes, verifies quote presence and negation consistency mechanically, and puts an explicit human approval gate in front of numbered handover releases.",
    description:
      "An evidence-linked knowledge-transfer platform built in FastAPI and PostgreSQL. Candidate claims carry explicit confidence labels, sensitive chunks stay out of external LLM calls by default, and only human-approved claim versions enter a numbered release.",
    highlights: [
      "Ingests notes, chat exports, task CSVs, and public GitHub activity into addressable chunks",
      "Mechanical verifier assigns Quote-verified, Inferred, Conflicting, or Unsupported labels",
      "Human approval boundary with immutable claim versions, conflict resolution, and numbered releases",
      "Questions Before I Leave workflow plus release acknowledgement for incoming teammates",
      "Pattern-based secret masking on ingestion and on LLM output before storage",
    ],
    architecture: {
      summary:
        "Server-rendered FastAPI + Jinja2 monolith backed by SQLAlchemy (PostgreSQL / SQLite), Alembic migrations, and strict boundary middleware.",
      pipeline: [
        { stage: "01 Ingestion", detail: "Parsers + secret masking before persistence" },
        { stage: "02 Extraction", detail: "Rule extractor or optional OpenAI-compatible LLM" },
        { stage: "03 Verification", detail: "Mechanical substring, span & negation check" },
        { stage: "04 Human Gate", detail: "Approver review, immutable version & release" },
      ],
      boundaries: [
        "Browser never calls external LLM providers directly; confidential chunks are withheld from remote extraction by default.",
        "Authorization is enforced server-side across four clearances (admin, approver, viewer, restricted), failing closed on unknown sensitivity.",
        "CSP restricts scripts and styles to 'self' (default-src 'self'; style-src 'self').",
      ],
    },
    decisions: [
      {
        choice: "Separate mechanical verification from extraction",
        rationale:
          "Treats both rule-based and LLM extractors as untrusted proposers. Even a hallucinating model cannot promote an unsupported claim to Quote-verified.",
      },
      {
        choice: "Server-rendered FastAPI + Jinja2 with strict CSP",
        rationale:
          "Eliminates client-side token storage, inline scripts, and third-party font/CDN requests while keeping permission checks directly tied to HTML responses.",
      },
      {
        choice: "Immutable claim versions tied to numbered releases",
        rationale:
          "Incoming teammates acknowledge a specific frozen snapshot rather than a moving draft that silently shifts beneath them.",
      },
    ],
    challenges: [
      "Evaluation testing caught a failure mode where an LLM echoed a secret inside a claim statement or quote, bypassing ingestion masking. Added post-extraction secret masking before database writes and logged masked counts.",
      "Role clearance SQL ranking needed fail-closed defaults so malformed sensitivity strings escalate above viewer clearance instead of leaking down.",
      "Login throttling behind proxies required escaping SQL LIKE wildcards on attacker-controllable client IPs and tracking server-side session revocation records.",
    ],
    security: [
      "PBKDF2-HMAC-SHA256 password hashing with per-password salt and dummy-hash timing balance for unknown users",
      "Signed Starlette session cookies backed by revocable server-side user_sessions rows + constant-time CSRF checks",
      "Database-backed failed-login throttling plus process-local rate limiting and strict Permissions-Policy headers",
      "Pattern-based secret and PII masking before storage and before optional remote LLM calls",
    ],
    results: [
      "CI verifies the full suite against both SQLite and PostgreSQL 16 alongside Chromium Playwright E2E tests and pip-audit.",
      "Documented rules-v1 evaluation baseline: 100% notes/tasks recall (5/5), 100% quote-check label accuracy (13/13), 6/6 scripted hallucinations blocked from Verified, and 0/8 secret leaks.",
      "Live deployment running on Render with an interactive six-step /tour using synthetic CampusEvents data.",
    ],
    future: [
      "Benchmark live LLM extraction recall on chat transcripts (app.quality --engine llm) against the established rules baseline.",
      "Replace process-local request rate limiting with a shared store when scaling beyond a single web worker.",
      "Automate backup-and-restore drills against the hosted PostgreSQL instance.",
    ],
    tech: [
      "Python",
      "FastAPI",
      "SQLAlchemy",
      "PostgreSQL",
      "Jinja2",
      "Alembic",
      "OpenAI-compatible LLM",
      "GitHub REST API",
      "Pytest",
      "Playwright",
      "GitHub Actions",
    ],
    status: "Live demo · CI + Playwright E2E",
    github: "https://github.com/aayush-as69/Handover",
    liveDemo: "https://handover-6s91.onrender.com",
    shot: "/projects/handover.webp",
    reflection:
      "Handover began with research — five survey and eight interview responses before writing code — so the workflow matched real team transitions. The rule I carried forward is that AI can propose a claim, but only a person should publish it. Next time, I would put the workflow in front of someone outside the project much earlier: a handoff tool has to make sense to someone with zero prior context.",
  },
  {
    name: "BriefReady",
    slug: "briefready",
    category: "AI · Client Intake",
    context: "Solo build · CodeAstra Hackathon (Round 2)",
    tagline: "From vague client request to honest brief",
    summary:
      "Sorts messy client messages into Confirmed, Unclear, and Missing — where every confirmed point quotes the client's own words.",
    problem:
      "Client inquiries arrive full of undefined adjectives ('modern', 'ASAP', 'flexible budget') and missing scope boundaries. Typical AI brief generators invent plausible answers to fill gaps, hiding unresolved risks until development is already underway.",
    solution:
      "BriefReady runs a deterministic rules engine (or optional Claude proposals) through an independent quote verifier that checks exact character positions in the source text. Confirmed items link to verbatim spans, vague terms become prioritized client questions, and client replies update open decisions through a diff-reviewed Answer-back loop.",
    description:
      "A stateless Flask and vanilla-JavaScript intake workspace requiring no database or API key. Every requirement keeps its own edit history, named sign-off tracking flags stale wording changes, and an append-only hash-chained audit log records every edit.",
    highlights: [
      "Three-bucket classification: Confirmed (position-verified quote), Unclear (vague phrase + question), Missing (no fabricated quote)",
      "Independent verifier.py rejects paraphrased or unpositioned claims; items can only be downgraded, never promoted",
      "Answer-back loop matches client replies by topic, previews every change before applying, and supports single-click reply undo",
      "Exports re-verified briefs to Markdown, plain text, PDF, and Word (.docx) with client wording preserved separately from user edits",
      "Zero accounts, zero stored requests, optional local draft recovery, and built-in doctor health command",
    ],
    architecture: {
      summary:
        "Stateless Python 3.11 + Flask backend paired with zero-build modular ES JavaScript and a Next.js preview host.",
      pipeline: [
        { stage: "01 Intake", detail: "In-memory text or .txt/.md/.eml/.docx parsing" },
        { stage: "02 Extraction", detail: "Deterministic rules or masked Claude proposals" },
        { stage: "03 Quote Verifier", detail: "Exact substring & character-offset verification" },
        { stage: "04 Brief & Reply", detail: "Tension detection, Answer-back & re-verified export" },
      ],
      boundaries: [
        "Server stores nothing across requests; client state resides in memory (or opt-in browser storage).",
        "When optional Claude mode is enabled, emails and phone numbers are masked before sending, and model output passes the exact same verifier.",
        "Exports re-verify client quotations against submitted source text on the server prior to rendering PDF/DOCX.",
      ],
    },
    decisions: [
      {
        choice: "Stateless architecture with zero database requirement",
        rationale:
          "Lets agencies paste confidential client messages without onboarding friction or server-side PII retention risks.",
      },
      {
        choice: "Vanilla JavaScript modules with no frontend bundler",
        rationale:
          "Keeps the Flask core deployable anywhere with zero Node build dependency and full CSP cleanliness, while unit-testing browser modules directly via node --test.",
      },
      {
        choice: "Separate client wording from editor edits",
        rationale:
          "Prevents user clarifications from ever being mislabeled as client-approved scope and invalidates prior sign-offs if wording shifts.",
      },
    ],
    challenges: [
      "Handling Answer-back corrections and retractions without false positives (e.g., distinguishing 'no longer need the mobile app' from 'don't forget mobile responsiveness') required strict correction-cue rules and comprehensive reply unit tests.",
      "Ambiguous currencies, non-ISO dates ('04/05'), and relative phrases ('next Friday') had to be forced into Unclear rather than guessed silently.",
      "Preventing round-trip tampering meant verifier.py re-checks client-supplied items against raw source documents on every reply and export.",
    ],
    security: [
      "Zero server-side persistence of pasted messages or uploaded .txt/.md/.eml/.docx files (read purely in memory)",
      "Contact masking (email/phone) prior to optional Claude API calls",
      "Hash-chained append-only audit log detecting external tampering in exported logs",
      "Automated axe-core accessibility verification and per-process rate limiting",
    ],
    results: [
      "603/603 checks passing across 66 synthetic test requests and 6 client replies via scripts/evaluate.py (rules-only baseline; synthetic test coverage, not real-world accuracy).",
      "428 automated tests covering core parsing, verification invariants, Answer-back edge cases, browser E2E, JS modules, and axe-core accessibility checks.",
      "Live preview deployed on Vercel (brief-ready-pied.vercel.app) alongside multi-job GitHub Actions CI.",
    ],
    future: [
      "Support multi-currency range parsing without explicit budget keywords (documented gap cur-gbp-range).",
      "Expand non-Latin PDF glyph export beyond Western European character coverage.",
      "Evaluate against a consented, anonymized corpus of real agency intake threads.",
    ],
    tech: [
      "Python",
      "Flask",
      "JavaScript (no framework)",
      "Pytest",
      "Playwright",
      "axe-core",
      "node:test",
      "Vercel",
    ],
    status: "Live demo · 603/603 eval checks",
    github: "https://github.com/aayush-as69/BriefReady",
    liveDemo: "https://brief-ready-pied.vercel.app",
    shot: "/projects/briefready.webp",
    shotWidth: 1440,
    shotHeight: 900,
    reflection:
      "Designing BriefReady around a zero-trust verifier changed how every feature worked: instead of prompting an LLM to 'be careful', verifier.py mechanically rejects anything without an exact character offset. That makes the deterministic baseline predictable and testable across 603 checks, while keeping optional AI strictly advisory.",
  },
  {
    name: "FlowForge",
    slug: "flowforge",
    category: "AI Agents · Business Automation",
    context: "Team STARTEND · Homingo Hackathon",
    tagline: "Automate the function, not just the task",
    summary:
      "End-to-end business workflow engine where AI gathers context and deterministic policy code controls autonomy, approvals, and spend.",
    problem:
      "Point automations handle isolated prompts while humans still bridge intake, vendor checks, policy evaluation, exception handling, and ERP posting — and granting an LLM direct execution authority over financial approvals is unsafe.",
    solution:
      "FlowForge models entire business functions as durable, resumable workflows on a single PostgreSQL-backed engine. Procurement and Company Sourcing run as native handlers while Expense Approval, IT Access, and Invoice Processing ship as pure Workflow Builder data specs.",
    description:
      "A Next.js 16 and FastAPI automation console backed by PostgreSQL 16. A plain-English request becomes a policy-checked, market-verified workflow with Level 1/2/3 autonomy, guarded external tool execution, and a hash-chained audit trail.",
    highlights: [
      "Single workflow engine supporting rewind, retry, conditional skips, and crash-safe resume via DB ownership leases",
      "Five functions shipped: Procurement and Company Sourcing in code; Expense Approval, IT Access, and Invoice Processing as Workflow Builder data specs",
      "Level 1 (auto_execute), Level 2 (review), and Level 3 (human_decision) autonomy computed from policies and thresholds with full rule traces",
      "Olostep market research verifies prices on cited pages directly; Crustdata company sourcing enforces per-call and rolling 24h credit ceilings",
      "Guarded tool layer enforcing allow-list, granted scopes, destructiveness blocks, idempotency keys, and audit logs",
    ],
    architecture: {
      summary:
        "Next.js 16 App Router console proxying to a FastAPI workflow engine backed by PostgreSQL 16, Alembic migrations, and background thread-pool runners.",
      pipeline: [
        { stage: "01 Intake & Plan", detail: "LLM or heuristic extraction into structured request" },
        { stage: "02 Policy & Market", detail: "Runtime policy rules + Olostep/Crustdata tools" },
        { stage: "03 Guarded Tools", detail: "Allow-list, scopes, idempotency & credit ceiling" },
        { stage: "04 Decision & ERP", detail: "Level 1/2/3 gate -> RBAC approval -> native ERP" },
      ],
      boundaries: [
        "Conditional UPDATE + unique workflows.request_id index guarantees two workers cannot start the same request twice.",
        "AI agents never receive destructive tools (accounting.release_payment is blocked unconditionally).",
        "Without external API keys (LLM_API_KEY, OLOSTEP_API_KEY, CRUSTDATA_API_KEY), FlowForge drops into clearly labeled heuristic/simulated modes that cannot alter financial outcomes.",
      ],
    },
    decisions: [
      {
        choice: "Model additional departments as data specs via Workflow Builder",
        rationale:
          "Proves the engine's abstractions generalize across functions (Expense, IT Access, Invoices) without duplicating state-machine or approval plumbing.",
      },
      {
        choice: "Enforce tool credit ceilings and idempotency keys before external API calls",
        rationale:
          "Prevents retry loops or concurrent requests from double-spending Crustdata credits or double-sending Resend/SMTP emails.",
      },
      {
        choice: "Build PostgreSQL-backed native ERP/CRM/HR systems of record",
        rationale:
          "Makes end-to-end PO commitments, cost-center budgets, and replayable policy simulations fully verifiable without faking external SaaS webhooks.",
      },
    ],
    challenges: [
      "Preventing double execution when two clicks or background threads race on the same workflow required conditional atomic UPDATE claims plus renewable database leases for crash recovery.",
      "Market benchmark checks via Olostep needed strict validation: figures not present verbatim on opened source pages are discarded rather than trusted from snippet text.",
      "Password resets needed to bump session_version so previously issued JWT session cookies invalidate immediately.",
    ],
    security: [
      "bcrypt password hashing, JWT sessions with session_version invalidation, and DB-backed per-IP/account login throttling",
      "Streamed request-body cap (256 KB) counting bytes during upload so chunked headers cannot exhaust memory",
      "Strict tool registry checking step allow-lists, per-workflow scopes, and destructiveness locks before execution",
      "Hash-chained append-only audit_events recording inputs, outputs, credit spend, and approval separation of duties",
    ],
    results: [
      "GitHub Actions CI runs ESLint, frontend tests (@testing-library/react), Next.js production build, Ruff lint, backend pytest against SQLite AND real PostgreSQL 16, plus a Docker container smoke test.",
      "Live demonstration deployed on Render (flowforge-0jl1.onrender.com).",
      "Policy simulator replays threshold changes against historical runs without mutating database state.",
    ],
    future: [
      "Promote the in-process thread-pool runner to a dedicated multi-worker queue when scaling across replicas.",
      "Extend SMTP email delivery beyond at-least-once semantics for environments unable to use Resend idempotency keys.",
      "Add real OAuth/connector adapters on top of the guarded tool interface.",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "Tailwind CSS",
      "FastAPI",
      "Python",
      "PostgreSQL",
      "Alembic",
      "OpenAI-compatible LLM",
      "Docker",
      "GitHub Actions",
    ],
    status: "Live demo · PostgreSQL 16 CI",
    github: "https://github.com/aayush-as69/FlowForge",
    liveDemo: "https://flowforge-0jl1.onrender.com",
    shot: "/projects/flowforge.webp",
    shotWidth: 1440,
    shotHeight: 900,
    reflection:
      "The sharpest lesson in FlowForge is that reliability in agentic apps has very little to do with prompt phrasing — it comes from conditional UPDATE locks, idempotency ledgers keyed by step and arguments, credit caps checked before spend, and deterministic code owning every threshold and approval boundary.",
  },
  {
    name: "BrandGuard",
    slug: "brandguard",
    category: "AI · Brand Governance",
    context: "Team STARTEND · CodeTitan Hackathon (Round 2)",
    tagline: "Brand consistency, grounded in evidence",
    summary:
      "Deterministic rules, pixel-level image checks, and a rule-verified AI judge with human sign-off for brand reviews.",
    problem:
      "Marketing and product reviews rely on scattered brand PDFs and subjective reviewer comments, causing off-brand vocabulary, unapproved claims, low-contrast banners, and missing audit records before launch.",
    solution:
      "BrandGuard checks copy and images against a searchable, clearance-scoped knowledge base. Deterministic rules and Pillow/NumPy pixel analyzers run first; an optional AI judge inspects masked text only and has any finding discarded unless it cites a real rule quote and exact span.",
    description:
      "A Flask brand-governance workspace featuring checked minimal/balanced/full rewrites, CIE76 image palette and logo clear-space measurement, server-enforced approval locks, and an admin quality benchmark loop.",
    highlights: [
      "Deterministic rule engine covering glossary terms, tone, pricing, dates, claims, alt text, and contrast",
      "Pixel-level image checks with Pillow & NumPy: CIE76 off-palette share (G-08), logo shape/clear space (G-09), and local text contrast (G-06)",
      "Checked rewrites re-verify every candidate option to ensure numbers, dates, and facts remain untouched before user click",
      "Source-aware access control hides restricted rules and rewrite suggestions from external agency accounts",
      "Admin Quality dashboard benchmarks precision and recall per rule with versioned, undoable guideline updates",
    ],
    architecture: {
      summary:
        "Flask 3.x + SQLite workspace with deterministic rules/pixel modules, background AI thread with strict citation validation, and server-side RBAC.",
      pipeline: [
        { stage: "01 Parse & Mask", detail: "DOCX/PDF/TXT ingestion + PII/handle masking" },
        { stage: "02 Deterministic", detail: "Text rules + Pillow/NumPy pixel measurements" },
        { stage: "03 Verified AI", detail: "Optional judge must cite real rule & content span" },
        { stage: "04 Sign-Off", detail: "Server checks all findings resolved; locks draft" },
      ],
      boundaries: [
        "Approvers cannot approve their own submissions, and the server blocks approval while any finding remains undecided.",
        "External agency roles cannot browse the knowledge base or infer restricted terms from suggested rewrites.",
        "Token-truncated or uncited AI responses are discarded automatically rather than partially applied.",
      ],
    },
    decisions: [
      {
        choice: "Run deterministic text and pixel rules before any AI call",
        rationale:
          "Keeps objective checks (banned terms, prices, contrast ratios, brand palette percentages) fast, reproducible, and verifiable without API keys.",
      },
      {
        choice: "Measure image assets directly from pixels rather than calling a vision LLM",
        rationale:
          "CIE76 color-space distance and shape-based clear-space checks give deterministic measurements (G-08, G-09, G-06) that can be unit-tested on sample banners.",
      },
      {
        choice: "Keep demo role switching inside an authenticated demo session",
        rationale:
          "Separates public /login security from judge convenience while preventing demo visitors from changing shared demo passwords or enabling TOTP lockouts.",
      },
    ],
    challenges: [
      "Ensuring external agency writers couldn't leak restricted brand guidelines through auto-fix diffs required source-level visibility filtering on both findings and checked rewrite options.",
      "Validating pixel contrast against local background regions around text rather than naive whole-image averages.",
      "Shipping a zero-setup hosted demo on Render's free tier without persistent disk meant idempotent bootstrap seeding of the synthetic Brewline Coffee workspace on startup.",
    ],
    security: [
      "scrypt password hashing (10+ char minimum), signed HttpOnly/SameSite=Lax cookies tied to per-user revocation epochs",
      "Optional RFC 6238 TOTP two-step verification with encrypted secrets and replay protection",
      "Restrictive Content-Security-Policy, CSRF rejection, and per-user AI rate limiting",
      "PII/contact/handle masking prior to optional LLM tone review",
    ],
    results: [
      "Automated test suite of ~225–285 tests (including test_quality.py, test_rewrite.py, test_pixels.py, and Playwright Chromium E2E) verified across Python 3.11, 3.12, and 3.13 in GitHub Actions plus pip-audit.",
      "Live Brewline Coffee demo deployed on Render (brandguard-demo.onrender.com) with guided tour and deployment smoke-test script.",
    ],
    future: [
      "Migrate single-instance SQLite persistence to PostgreSQL for concurrent multi-team deployments.",
      "Move optional AI checks from an in-process background thread to an external persistent job queue.",
      "Expand benchmark corpus beyond synthetic Brewline fixtures.",
    ],
    tech: [
      "Python",
      "Flask",
      "Pillow",
      "NumPy",
      "SQLite",
      "Pytest",
      "Playwright",
      "Docker",
      "GitHub Actions",
      "Render",
    ],
    status: "Live demo · Python 3.11–3.13 CI",
    github: "https://github.com/aayush-as69/BrandGuard",
    liveDemo: "https://brandguard-demo.onrender.com",
    shot: "/projects/brandguard.webp",
    reflection:
      "BrandGuard's deterministic core made it easy to write strict regression tests for rules, checked rewrites, and pixel measurements (~225+ tests in CI). Deploying the live Brewline Coffee demo on Render turned out to be just as valuable — letting visitors walk a draft from finding to sign-off in one click instead of cloning locally.",
  },
  {
    name: "MaskChat",
    slug: "maskchat",
    category: "Full-Stack · Social Good",
    context: "Independent MERN Architecture Rebuild",
    tagline: "Privacy-first peer mentorship for campus communities",
    summary:
      "Anonymous real-time mentorship matching students with verified senior mentors without exposing personal identities.",
    problem:
      "Students often avoid asking academic or career questions when reaching out to seniors exposes their real name and profile — while open anonymous chats invite impersonation, spam, and unmoderated abuse.",
    solution:
      "MaskChat separates internal identity from public session aliases on the server, verifies mentors via admin-reviewed institutional ID uploads, dispatches requests across a persisted matching queue (top 3 ranked mentors simultaneously), and runs real-time Socket.IO chat behind strict membership and content checks.",
    description:
      "A MERN-stack platform (React 18, Vite, Express, MongoDB, Socket.IO) engineered around the server as the trust boundary — supporting 1:1 mentoring, group sessions, institution-scoped forums, moderation evidence views, and optional Prometheus metrics.",
    highlights: [
      "Identity separation: stable anonymous aliases in chat while real profiles remain strictly server-side",
      "Persisted matching queue ranks mentors by institution, topic, language, and weekly slots, offering requests to top 3 mentors simultaneously",
      "Mentor onboarding gates visibility behind signature-verified institutional ID uploads (stored outside web root) and admin approval",
      "Authenticated Socket.IO rooms re-check membership and mentor approval on every send and disconnect live sockets on logout or ban",
      "Contact-detail blocking across chat, notes, and forums plus moderation audit trails and optional Redis horizontal scaling",
    ],
    architecture: {
      summary:
        "React 18 + Vite SPA communicating over REST + Socket.IO with an Express API, MongoDB/Mongoose persistence, matching worker, and optional Redis adapter.",
      pipeline: [
        { stage: "01 Auth & Alias", detail: "HttpOnly JWT cookie + CSRF + anonymous alias map" },
        { stage: "02 Mentor Gate", detail: "Signature-checked ID upload -> admin approval" },
        { stage: "03 Match Worker", detail: "Persisted queue offers top 3 ranked mentors" },
        { stage: "04 Realtime Chat", detail: "Socket.IO membership check + contact filter" },
      ],
      boundaries: [
        "All public registration routes assign student role only; mentor privileges require admin approval of an application.",
        "Uploaded ID documents are magic-byte verified (JPEG/PNG/PDF <= 5 MB), stored with random names outside public folders, and served with no-store.",
        "Shared demo accounts (when DEMO_MODE=true) carry a restricted demo token claim blocked from moderation, ID uploads, and AI calls.",
      ],
    },
    decisions: [
      {
        choice: "Rebuild from ephemeral in-memory sessions to persisted MERN queues & audit logs",
        rationale:
          "Ephemeral rooms made moderation impossible after a session closed. Persisting conversation records and matching queues enables accountability alongside anonymity.",
      },
      {
        choice: "Re-verify membership and revocation state on Socket.IO events",
        rationale:
          "Prevents a banned or logged-out user with an open WebSocket from continuing to emit messages into an active mentorship room.",
      },
      {
        choice: "Enforce production config guards at server boot",
        rationale:
          "Startup fails closed if default secrets, insecure cookies, or missing institutional-domain enforcement are left enabled in production.",
      },
    ],
    challenges: [
      "Balancing strict student anonymity with moderator accountability required keeping real identities decoupled in server storage while preserving immutable report evidence packets.",
      "Two-sided rating validation: ensuring ratings can only be submitted after genuine two-way message exchange rather than one-sided spam.",
      "Documented offline environment limitations during initial test verification where MongoDB-backed API integration suites require a dedicated MONGO_TEST_URI instance.",
    ],
    security: [
      "bcrypt password hashing, HttpOnly JWT session cookies, Helmet headers, exact-origin CORS, and double-submit CSRF validation",
      "Zod schema validation on REST payloads + authentication rate limits + Socket.IO per-event throttling",
      "Institutional ID signature validation (JPEG/PNG/PDF, 5 MB cap) and automatic document deletion upon rejection",
      "Server-side AI gateway keeping provider keys off the browser and rejecting email/phone patterns",
    ],
    results: [
      "Deployed demo available (mask-chat-mern.vercel.app) alongside documented runbooks, security model, and feature-parity audit.",
      "Pure-Node unit tests verify matching ranking logic and observability thresholds; production client bundle and MongoDB integration harnesses documented in docs/FINAL_TEST_REPORT.md.",
    ],
    future: [
      "Connect live institutional OIDC/SSO provider verification (institutionVerifiedAt) for campus production rollout.",
      "Execute full Socket.IO two-instance Redis adapter integration tests in CI with dedicated MongoDB + Redis services.",
      "Add automated E2E coverage for the mentor approval and moderation escalation paths.",
    ],
    tech: [
      "React",
      "Vite",
      "Node.js",
      "Express",
      "MongoDB",
      "Mongoose",
      "Socket.IO",
      "GitHub Actions",
      "Vercel",
    ],
    status: "Pilot-stage · live demo",
    github: "https://github.com/aayush-as69/MaskChat-MERN",
    liveDemo: "https://mask-chat-mern.vercel.app",
    shot: "/projects/maskchat.webp",
    shotWidth: 1200,
    shotHeight: 751,
    reflection:
      "The first version of MaskChat wiped chat sessions from memory when they ended. Rebuilding on MERN with persisted queues and audit trails forced us to reconcile anonymity with safety upfront: users stay pseudonymous to each other, while the server holds the audit record needed when abuse is reported.",
  },
  {
    name: "TerraSync",
    slug: "terrasync",
    category: "AI · Civic Tech",
    context: "Team BitBenders (Backend Lead) · HackBase HackDays Ed. 2",
    tagline: "Civic complaints, triaged by AI and checked by a trust layer",
    summary:
      "Routes citizen text, voice, photo, and GPS reports to Greater Noida wards and departments through a server-side AI trust layer.",
    problem:
      "Municipal complaints arrive incomplete, misrouted, or duplicated, while blindly trusting an LLM to dispatch city crews risks sending urgent safety issues to the wrong department or losing tracking history.",
    solution:
      "TerraSync treats Gemini strictly as an advisory recommender. Citizens submit complaints via text or browser voice with GPS and photos; Flask validates AI classifications against live database categories, departments, confidence gates, and duplicates before auto-routing, while low-confidence items drop cleanly to human triage.",
    description:
      "A Flask and MySQL 8 civic operations platform built with Team BitBenders — spanning citizen reporting, ward polygon matching, supervisor command maps, field repair verification, SLA escalation workers, and a PII-anonymized transparency view.",
    highlights: [
      "Server-side AI trust policy checks schema, live DB categories/departments, duplicate signals, and confidence thresholds before auto-routing",
      "Three-tier resilience: primary Gemini model -> fallback Gemini model -> deterministic local fallback so reporting never blocks on AI",
      "Transactional MySQL notification_jobs and SLA escalation workers using row locks (SKIP LOCKED / atomic claims) and rate-limit backoff",
      "Full lifecycle (Reported -> Acknowledged -> In Progress -> Resolved -> Verified) with citizen verification of repair photos",
      "Geospatial ward detection from WGS84 boundaries plus scoped supervisor dashboards and PII-suppressed heatmaps",
    ],
    architecture: {
      summary:
        "Flask application + background CLI operations worker backed by MySQL 8, private evidence image storage, Gemini advisory API, and Console/Twilio SMS adapters.",
      pipeline: [
        { stage: "01 Citizen Report", detail: "Text/voice + photo + GPS matched to ward" },
        { stage: "02 Advisory AI", detail: "Budget-reserved Gemini call with prompt-injection quoting" },
        { stage: "03 Trust Policy", detail: "Schema, live FK, duplicate & confidence gates" },
        { stage: "04 Ops & Worker", detail: "MySQL case state, SLA worker & citizen verification" },
      ],
      boundaries: [
        "Browser never communicates with Gemini; per-citizen and global Gemini request budgets are reserved in MySQL before calling the provider.",
        "Department supervisors only see their department's cases; public transparency endpoints suppress PII and cells with fewer than three distinct reporters.",
        "Revision numbers protect staff updates from overwriting concurrent edits on stale tabs.",
      ],
    },
    decisions: [
      {
        choice: "Replace daemon threads for SMS and escalations with transactional MySQL jobs",
        rationale:
          "Identified in engineering audit that process-local threads lost alerts when Gunicorn recycled workers; row-locked MySQL jobs survive restarts and retry cleanly on 429s.",
      },
      {
        choice: "Atomic row locking during OTP verification",
        rationale:
          "Prevents race conditions where concurrent OTP submissions could validate the same single-use code twice.",
      },
      {
        choice: "Store private evidence photos behind authorized Flask routes",
        rationale:
          "Normalizes uploaded repair/incident images and avoids exposing citizen uploads as unauthenticated static files.",
      },
    ],
    challenges: [
      "Hit MySQL error 3823 (a CHECK constraint conflicting with cascading foreign keys) during early schema expansion and resolved missing audit columns before building the supervisor SLA console.",
      "Post-baseline audit uncovered hardcoded ward assumptions and thread-local SMS dispatch; resolved systematically via migration 006 and MASTER_RELEASE.md verification.",
      "Preventing prompt injection inside citizen descriptions required quoting untrusted text and validating proposed category/department IDs strictly against live MySQL rows.",
    ],
    security: [
      "CSRF protection, citizen/staff OTP & password flows with row-locked code verification",
      "Prompt-injection quoting and strict schema/DB-lookup validation of Gemini JSON outputs",
      "Per-citizen and global AI call budgets reserved prior to provider invocation",
      "Docker + Gunicorn + Caddy HTTPS deployment configuration",
    ],
    results: [
      "24 offline unit tests covering schema validation, deterministic fallback, timeouts, prompt-injection quoting, and review policy.",
      "Superseded the earlier CivicSync prototype with full SLA tracking, operations analytics, and isolated simulated-outage demo mode.",
    ],
    future: [
      "Automate live MySQL + worker container integration tests in GitHub Actions alongside existing offline unit tests.",
      "Connect municipal GIS ward polygons directly to live department directory feeds.",
      "Add real-world load benchmarks for concurrent field-worker photo uploads.",
    ],
    tech: [
      "Python",
      "Flask",
      "MySQL",
      "Gemini API",
      "Docker",
      "Gunicorn",
    ],
    status: "Working prototype · HackBase Ed. 2",
    github: "https://github.com/aayush-as69/terrasync",
    liveDemo: null,
    shot: "/projects/terrasync.webp",
    reflection:
      "My biggest takeaway from TerraSync was that the AI trust layer only works as well as the database schema and job queues underneath it. Hitting MySQL error 3823 and later refactoring daemon-thread SMS dispatch into row-locked transactional MySQL jobs proved that boring backend foundations determine whether an AI feature is actually reliable.",
  },
  {
    name: "Mentiq",
    slug: "mentiq",
    category: "AI · Adaptive EdTech",
    context: "Independent Full-Stack EdTech Build",
    tagline: "AI that learns how you learn",
    summary:
      "Adaptive Class 10 Physics (CBSE / NCERT) tutor powered by a deterministic learner model, misconception detection, and spaced repetition.",
    problem:
      "Generic AI chat tutors give students answers without remembering what concepts they missed yesterday or diagnosing systematic mistakes like sign errors or unit conversion slips.",
    solution:
      "Mentiq isolates pedagogical state in a pure, deterministic JavaScript engine (src/engine) tracking mastery, difficulty calibration, spaced repetition intervals, and named misconceptions across 86 curated Class 10 Physics questions — keeping AI strictly as an optional enhancement for hints and explanations.",
    description:
      "A Next.js 16, React 19, and PostgreSQL/Drizzle application with dedicated student, teacher, and admin portals, timed full-syllabus mock exams, and deterministic fallbacks when no LLM API key is configured.",
    highlights: [
      "Pure deterministic src/engine: handles grading, mastery updates, difficulty calibration, spaced-review queues, and misconception detection without an LLM",
      "Tracks specific reasoning mistakes (e.g., cm -> m conversion errors) to steer subsequent question selection",
      "Diagnostic onboarding quiz seeds the student's learner model across chapters, followed by timed mock exams and prioritized study plans",
      "Role-separated portals for students, teachers (class-wide mastery & per-student drill-downs), and admins (syllabus & question-bank CRUD)",
      "Pluggable OpenAI / Anthropic tutor layer with input validation, rate limits, and full offline/no-key parity",
    ],
    architecture: {
      summary:
        "Next.js 16 App Router full-stack app using Drizzle ORM + PostgreSQL, pure engine modules, Zod-validated REST handlers, and pluggable AI providers.",
      pipeline: [
        { stage: "01 Content Data", detail: "86 Physics questions organized by concept" },
        { stage: "02 Pure Engine", detail: "Deterministic grading, mastery & spaced review" },
        { stage: "03 Services & DB", detail: "PostgreSQL + Drizzle learner snapshots" },
        { stage: "04 AI Tutor", detail: "Optional OpenAI/Anthropic with fallback hints" },
      ],
      boundaries: [
        "All API handlers wrap authentication, role checks, Zod payload validation, and rate limits through shared lib/http.js middleware.",
        "Grading and mastery state transitions never depend on LLM output, preventing hallucinated score adjustments.",
        "Syllabus content lives as structured data (src/content/class10-physics), allowing new subjects without engine changes.",
      ],
    },
    decisions: [
      {
        choice: "Keep grading, mastery, and spaced repetition 100% deterministic in src/engine",
        rationale:
          "Makes pedagogical progression reproducible, instant, and zero-cost, while avoiding LLM grading drift.",
      },
      {
        choice: "Store syllabus & misconceptions as modular content data",
        rationale:
          "Decouples curriculum expansion (Chemistry, Maths, Classes 9/11/12) from core scheduling and calibration algorithms.",
      },
      {
        choice: "Provide one-click seeded demo personas alongside classroom join codes",
        rationale:
          "Lets educators and reviewers test the diagnostic onboarding, teacher analytics, and admin tools immediately.",
      },
    ],
    challenges: [
      "Designing misconception patterns that distinguish arithmetic slips from conceptual formula confusion across multi-step numerical Physics problems.",
      "Synchronizing client-side timed mock exam state cleanly with server-side grading and spaced-repetition updates.",
      "Documented open roadmap items honestly in the repository: expanding automated unit tests directly around src/engine and resolving remaining React-hooks lint warnings in exam components.",
    ],
    security: [
      "Role-based access control separating student, teacher, and admin API routes",
      "Zod input validation and centralized error/rate-limit handling in lib/http.js",
      "Configurable secure session cookies (COOKIE_SECURE) and server-only AI provider keys",
    ],
    results: [
      "Deployed live on Vercel (mentiq-seven.vercel.app) with Student, Teacher, and Admin demo walkthroughs and classroom code 10A-PHY.",
      "GitHub Actions CI verifies ESLint and Next.js production builds on Node 22.",
    ],
    future: [
      "Add comprehensive node:test unit suites covering every function inside src/engine.",
      "Expand curriculum packs beyond Class 10 Physics into Chemistry and Mathematics.",
      "Add teacher question-bank import/export and weekly progress summaries.",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "JavaScript (JSX-only)",
      "Tailwind CSS",
      "PostgreSQL",
      "Drizzle ORM",
      "OpenAI / Anthropic",
      "GitHub Actions",
      "Vercel",
    ],
    status: "Live demo · CI build verified",
    github: "https://github.com/aayush-as69/mentiq",
    liveDemo: "https://mentiq-seven.vercel.app",
    shot: "/projects/mentiq.webp",
    shotWidth: 1440,
    shotHeight: 900,
    reflection:
      "Separating the deterministic learning engine from the optional LLM tutor layer made Mentiq genuinely useful even without an API key. The biggest gap still on my roadmap is adding dedicated automated unit tests for src/engine itself so curriculum additions can't regress mastery math.",
  },
  {
    name: "ExceptionPilot",
    slug: "exceptionpilot",
    category: "Full-Stack · Finance Ops",
    context: "Independent Finance Workflow System",
    tagline: "Explainable invoice exception management",
    summary:
      "Matches POs, invoices, and goods receipts with deterministic risk factors, version-aware policy retrieval, and an append-only audit trail.",
    problem:
      "Invoice discrepancies become costly payment errors when matching data, accounting policy versions, and human sign-offs sit across disconnected spreadsheets and email threads.",
    solution:
      "ExceptionPilot unifies three-way PO/invoice/GRN matching, deterministic tolerance and duplicate checks, PostgreSQL lexical + optional pgvector policy retrieval, and single-use separation-of-duties approvals backed by an append-only audit log.",
    description:
      "A scoped Next.js, Node.js, and PostgreSQL/Drizzle finance exception workspace designed with explicit boundaries: it never releases payments and never lets an AI model execute financial state transitions.",
    highlights: [
      "Three-way PO / invoice / GRN matching with variance, tolerance, and duplicate indicators",
      "Version-aware policy retrieval filtering active/effective policy dates via lexical search + optional pgvector embeddings",
      "Role-aware approval thresholds, separation of duties, single-use decisions, and read-only workflow simulation mode",
      "Append-only audit trail capturing before/after state transitions, holds, procurement tasks, and SLA tracking",
      "Backend RBAC, secure sessions, CSP headers, upload validation, and canonical-origin checks",
    ],
    architecture: {
      summary:
        "Next.js App Router UI and route handlers backed by PostgreSQL 17 + Drizzle ORM, retrieval modules (src/lib/retrieval.ts), and domain rules (src/lib/domain.ts).",
      pipeline: [
        { stage: "01 Matching", detail: "PO / Invoice / GRN tolerance & risk scoring" },
        { stage: "02 Policy RAG", detail: "Effective-date filter -> lexical / pgvector" },
        { stage: "03 Packet", detail: "Grounded investigation packet (LLM optional)" },
        { stage: "04 Approval", detail: "Separation of duties -> append-only audit" },
      ],
      boundaries: [
        "Financial state changes are enforced exclusively in backend domain logic (domain.ts), never via client state.",
        "Retrieval confidence scores are explicitly documented as evaluation signals rather than calibrated truth probabilities.",
        "Simulation mode previews sensitive workflow steps without mutating financial state.",
      ],
    },
    decisions: [
      {
        choice: "Filter policy documents by effective version date before retrieval",
        rationale:
          "Prevents superseded accounting policies from surfacing in active exception investigations.",
      },
      {
        choice: "Enforce append-only audit tables at the database/Drizzle layer",
        rationale:
          "Ensures before-and-after exception resolutions remain inspectable during later financial reviews.",
      },
    ],
    challenges: [
      "Designing single-use approval locks and separation-of-duties constraints so the user creating or overriding an exception cannot sign off on its financial threshold.",
      "Pairing optional semantic pgvector retrieval with deterministic lexical search so the application still works cleanly when no embedding provider is configured.",
    ],
    security: [
      "Backend RBAC enforcement, secure session cookies, Content-Security-Policy & security headers",
      "Upload validation and canonical-origin verification on state-changing requests",
      "No payment-release authority or autonomous financial tool execution granted to LLMs",
    ],
    results: [
      "Functional single-tenant demonstration covering three-way matching, policy retrieval, simulation mode, and full PostgreSQL/Drizzle audit history.",
    ],
    future: [
      "Publish a hosted demo environment with pre-seeded synthetic invoices and exceptions.",
      "Calibrate retrieval confidence thresholds against a larger labeled finance-policy evaluation set.",
    ],
    tech: [
      "Next.js",
      "React",
      "Node.js",
      "PostgreSQL",
      "Drizzle ORM",
      "pgvector",
      "Gemini / OpenAI",
      "Docker",
    ],
    status: "Functional demonstration",
    github: "https://github.com/aayush-as69/exceptionpilot",
    liveDemo: null,
    shot: "/projects/exceptionpilot.webp",
    shotWidth: 1200,
    shotHeight: 675,
    reflection:
      "The three-way matching gets the attention, but the part I'd defend hardest is the append-only audit trail, single-use approvals, and separation of duties — they're what make an exception decision explainable later. What I'd do differently is ship a hosted demo with seeded invoices so visitors can trace an exception without running PostgreSQL locally.",
  },
  {
    name: "BharatCode Atlas",
    slug: "bharatcode-atlas",
    category: "Full-Stack · Developer Tools",
    context: "JavaScript-only Next.js 15 Research Workspace",
    tagline: "A research workspace for a 294-project build league",
    summary:
      "Search, compare, and inspect repository-level architecture signals across 294 BharatCode Build League projects.",
    problem:
      "When hundreds of hackathon repositories ship simultaneously, discovering genuinely interesting implementations and understanding how teams structured them requires wading through noisy README claims.",
    solution:
      "BharatCode Atlas indexes the 294-project dataset into a fast research workspace with ranked evidence signals — parsing real dependency manifests (package.json, requirements.txt, pyproject.toml, go.mod, Cargo.toml), path segments, and README text in strict order of trust.",
    description:
      "A JavaScript-only Next.js 15 and React 19 workspace featuring multi-project architecture comparisons, local study tracking, hidden-gem rankings, and a retrieval-grounded AI Researcher.",
    highlights: [
      "Search, signal filtering, hidden-gem discovery, and ranking across all 294 indexed repositories",
      "Evidence hierarchy inspects manifests first, file paths second (by path segment), and README terms last",
      "Side-by-side comparison of 2–4 projects across architecture layers, dependencies, and raw source signals",
      "Browser-local Research Workspace tracking study progress (To Study -> Studying -> Learned -> Applied) without requiring login",
      "Automated verification scripts checking JavaScript-only compliance (verify:js), dataset integrity (verify:data), and node:test suites",
    ],
    architecture: {
      summary:
        "Next.js 15 App Router workspace enforcing strict JavaScript/JSX purity, offline corpus indexing, and fenced untrusted-data prompting for the optional AI Researcher.",
      pipeline: [
        { stage: "01 Corpus Sync", detail: "294 hackathon records + data integrity checks" },
        { stage: "02 Inspector", detail: "Manifest > path segment > README signal extraction" },
        { stage: "03 Compare & Notes", detail: "2-4 repo matrix + localStorage study tracker" },
        { stage: "04 AI Researcher", detail: "Tokenized corpus retrieval passed as fenced data" },
      ],
      boundaries: [
        "Derived Atlas signals are displayed strictly separate from official BharatCode metrics.",
        "Retrieved project descriptions are fenced as untrusted data when passed to the optional AI Researcher.",
      ],
    },
    decisions: [
      {
        choice: "Rank manifest evidence strictly above README text",
        rationale:
          "Prevents buzzword-heavy READMEs from inflating technology detection scores when dependencies aren't actually installed.",
      },
      {
        choice: "Enforce JavaScript/JSX-only repository discipline via CI check (verify:js)",
        rationale:
          "Keeps build complexity minimal and lets node:test execute directly against source modules with zero transpile step.",
      },
    ],
    challenges: [
      "Source descriptions are truncated around 190 characters upstream, requiring careful quality flags (quality_flags) so downstream comparisons highlight incomplete metadata honestly.",
      "Eliminating false positives in path matching required matching exact path segments rather than naive substrings.",
    ],
    security: [
      "Zero authentication secrets stored client-side; optional public GitHub profile lookup uses standard read-only APIs",
      "Prompt-fencing retrieved corpus records as untrusted data in AI Researcher queries",
      "CI enforces verify:js, verify:data, node:test, and next build",
    ],
    results: [
      "Live workspace deployed on Vercel (bharat-code-atlas.vercel.app) indexing 294 projects with offline unit and route test suites.",
    ],
    future: [
      "Add deeper dependency graph analysis across multi-package monorepos in the dataset.",
      "Gather user feedback from league participants to refine the hidden-gem ranking weights.",
    ],
    tech: [
      "Next.js 15",
      "React 19",
      "JavaScript (JSX-only)",
      "Node.js",
      "GitHub REST API",
      "node:test",
      "GitHub Actions",
      "Vercel",
    ],
    status: "Live demo · 294 projects indexed",
    github: "https://github.com/aayush-as69/BharatCode-Atlas",
    liveDemo: "https://bharat-code-atlas.vercel.app",
    shot: "/projects/bharatcode-atlas.webp",
    reflection:
      "Atlas holds strictly to showing the evidence behind every signal: dependency manifests rank above file paths, which rank above README claims, and even the AI Researcher links directly to the retrieved projects behind every answer.",
  },
  {
    name: "VoiceOps — ZentroMart",
    slug: "voiceops",
    category: "AI · Voice & RAG",
    context: "Team BitBenders · Academic Capstone Prototype",
    tagline: "Grounded customer support through text and voice",
    summary:
      "Retrieval-grounded support agent that answers from verified store policies, verifies callers before order lookup, and integrates Gnani.ai speech.",
    problem:
      "Customer support chatbots frustrate callers when they hallucinate return windows or invent order statuses instead of checking policy documents and refusing unverified lookups.",
    solution:
      "VoiceOps pairs TF-IDF/cosine lexical retrieval over ZentroMart's knowledge base with verification-gated order/ticket tools (requiring phone-suffix or delivery-pincode match) and Gnani.ai STT/TTS adapters for microphone and batch audio workflows.",
    description:
      "A FastAPI customer-support prototype featuring synthetic evaluation benchmarks, explicit provider failure states, and a full automated pytest suite.",
    highlights: [
      "Explainable TF-IDF / cosine similarity retrieval returning exact source and section metadata",
      "Order lookup tool gated behind phone-suffix or delivery-pincode verification",
      "Gnani.ai STT / TTS adapters supporting both browser mono 16-bit PCM WAV microphone input and batch audio (WAV/MP3/FLAC/M4A/OGG)",
      "Explicit failure/fallback states when voice or LLM providers error rather than fabricating order results",
      "Evaluation scripts for retrieval Recall@5, single-turn QA, multi-turn conversations, and dataset integrity",
    ],
    architecture: {
      summary:
        "FastAPI application routing browser text/audio through Gnani STT, lexical TF-IDF retrieval, policy-guarded order tools, and Gnani TTS.",
      pipeline: [
        { stage: "01 Input", detail: "Text chat or 16-bit PCM browser audio -> Gnani STT" },
        { stage: "02 Retrieval", detail: "TF-IDF cosine search with section metadata" },
        { stage: "03 Tool Guard", detail: "Phone-suffix / pincode check on order lookup" },
        { stage: "04 Response", detail: "Policy-grounded LLM reply -> text / Gnani TTS" },
      ],
      boundaries: [
        "All ZentroMart customers, orders, and audio clips are synthetic evaluation fixtures; dataset and keys are excluded from git.",
        "Tool calls require caller verification before surfacing synthetic order status.",
      ],
    },
    decisions: [
      {
        choice: "Use TF-IDF/cosine lexical retrieval over dense embeddings initially",
        rationale:
          "Keeps retrieval completely transparent, deterministic, zero-cost, and easy to inspect against Recall@5 gold IDs.",
      },
      {
        choice: "Return explicit failure states on provider unavailability",
        rationale:
          "Guarantees an unreachable STT or LLM service degrades cleanly instead of returning made-up store policies.",
      },
    ],
    challenges: [
      "Lexical TF-IDF retrieval accurately hit 90/90 gold evidence IDs on the practice set, yet by design cannot bridge synonymous phrasing absent from the indexed terms.",
      "Browser microphone workflows required converting client audio cleanly into mono 16-bit PCM WAV prior to Gnani STT upload.",
    ],
    security: [
      "Order lookups protected by phone-suffix or delivery-pincode match",
      "All provider keys isolated server-side; dataset excluded from version control",
      "Explicit refusal / uncertainty handling when knowledge-base evidence is missing",
    ],
    results: [
      "20 Oct 2026 practice evaluation run: RAG evaluation 52/52 (100%) vs. LLM-only baseline 11/52 (21.1%), Retrieval Recall@5 90/90 gold IDs, 96/96 multi-turn conversation turns, 5/5 batch audio clips, and 113 passing pytest tests (synthetic practice scope).",
      "Live web interface hosted on Vercel (voiceops-zentromart.vercel.app).",
    ],
    future: [
      "Benchmark hybrid dense-embedding + TF-IDF retrieval against the same 52-question and 96-turn evaluation harness.",
      "Measure end-to-end voice latency under real network jitter.",
    ],
    tech: [
      "Python",
      "FastAPI",
      "TF-IDF RAG",
      "Gnani.ai STT / TTS",
      "OpenAI-compatible LLM",
      "Pytest",
      "Vercel",
    ],
    status: "Live demo · 113 tests · 52/52 eval",
    github: "https://github.com/aayush-as69/voiceops-zentromart",
    liveDemo: "https://voiceops-zentromart.vercel.app",
    shot: "/projects/voiceops.webp",
    shotWidth: 1200,
    shotHeight: 825,
    reflection:
      "VoiceOps follows one rule: say \"I don't know\" rather than guess. Plain TF-IDF kept retrieval explainable and hit 90/90 Recall@5 on the practice benchmark, though it will miss paraphrases. If I extend it, I'd benchmark hybrid embeddings against the exact same evaluation harness and let the numbers decide.",
  },
  {
    name: "Meetloop",
    slug: "meetloop",
    category: "AI Agents · Productivity",
    context: "Time-Boxed 4-Hour Hackathon Prototype",
    tagline: "Meeting transcripts into confirmed execution",
    summary:
      "Extracts decisions, owners, and deadlines from spoken transcripts, flags contradictions with past meetings, and files GitHub issues only after explicit sign-off.",
    problem:
      "Action items spoken during meetings vanish inside .vtt captions or informal chat notes, while auto-posting unreviewed AI extractions spams team issue trackers with duplicate or hallucinated tasks.",
    solution:
      "Meetloop parses pasted, dictated, or .txt/.vtt transcripts, resolves relative deadlines in deterministic Python code, checks new decisions against stored meeting memory for contradictions, and gates GitHub issue creation behind idempotent human approval.",
    description:
      "A Flask and SQLite meeting-to-execution agent supporting Gemini, Anthropic, or offline rule-based extraction with 24h/1h/overdue reminders and weekly per-person digests.",
    highlights: [
      "Handles messy spoken input (.txt / .vtt, filler words, self-corrections, Name: sentence speaker attribution)",
      "Cross-meeting memory detects potential contradictions against earlier stored decisions",
      "Human approval gate + idempotency key guarantees approved items never post duplicate GitHub issues",
      "Deterministic Python date resolution and rule-based fallback (MEETLOOP_EXTRACTOR=rules) when no LLM key is set",
      "24h, 1h, and overdue reminder queues plus a simulated ?now= time parameter for demo testing",
    ],
    architecture: {
      summary:
        "Flask + SQLite application separating LLM/rule extraction from deterministic date resolution, contradiction persistence, and idempotent GitHub Issues writes.",
      pipeline: [
        { stage: "01 Transcript", detail: "Paste, dictate or upload .txt / .vtt captions" },
        { stage: "02 Extract + Date", detail: "Gemini/Anthropic or rules; Python date math" },
        { stage: "03 Memory Check", detail: "Cross-meeting conflict detection -> review" },
        { stage: "04 GitHub Sync", detail: "Human sign-off -> idempotent GitHub issue" },
      ],
      boundaries: [
        "Missing or ambiguous owners/deadlines are marked needs review instead of guessed.",
        "Outbound digest currently renders an explicit in-app email preview rather than claiming live SMTP dispatch.",
      ],
    },
    decisions: [
      {
        choice: "Resolve relative deadlines ('next Tuesday') in Python rather than trusting LLM timestamps",
        rationale:
          "Eliminates calendar arithmetic errors from language models by computing offsets against the recorded meeting date.",
      },
      {
        choice: "Enforce idempotency before GitHub Issues API calls",
        rationale:
          "Prevents double-posting issues if a reviewer clicks confirm twice or retries a slow network request.",
      },
    ],
    challenges: [
      "Shipping a complete extract-review-post pipeline inside a four-hour solo hackathon window required prioritizing the deterministic rule fallback early.",
      "Contradiction detection produces review signals rather than objective proof, requiring clear side-by-side display of prior vs. new decisions.",
    ],
    security: [
      "GitHub API tokens and LLM keys stay strictly server-side in .env",
      "Explicit human confirmation required before any external GitHub mutation",
      "Idempotent posting guards against duplicate issue creation",
    ],
    results: [
      "Functional hackathon prototype supporting offline rule-only mode, Gemini/Anthropic adapters, conflict logging, and deterministic ?now= reminder testing.",
    ],
    future: [
      "Test end-to-end flows earlier during time-boxed builds and connect verified outbound email/Slack reminder delivery.",
      "Expand rule-based fallback coverage for informal multi-speaker cross-talk.",
    ],
    tech: [
      "Python",
      "Flask",
      "SQLite",
      "Gemini API",
      "Anthropic API",
      "GitHub API",
    ],
    status: "Functional prototype",
    github: "https://github.com/aayush-as69/meet-loop",
    liveDemo: null,
    shot: "/projects/meetloop.webp",
    reflection:
      "I built Meetloop solo inside a four-hour hackathon window. Shipping the deterministic rule-based fallback saved the build so the entire flow runs without an API key. Next time in a time-boxed sprint, I would run the full end-to-end integration test much earlier instead of leaving live verification to the final stretch.",
  },
];

// Secondary / related repositories featured in the GitHub integration section
// and static fallback snapshot when GitHub API is unreachable or rate-limited.
export const moreRepos = [
  {
    name: "DemoForge",
    description:
      "Turns a GitHub repo, live site, or screen recording into a captioned MP4 product demo using Playwright, Gnani TTS, and FFmpeg.",
    tech: ["Next.js", "React 19", "PostgreSQL", "Playwright", "FFmpeg"],
    github: "https://github.com/aayush-as69/DemoForge",
    liveDemo: null,
  },
  {
    name: "vibex",
    description:
      "VibeX Shield — explainable deterministic cyber-safety scanner for suspicious links, scam messages, and risky code + MV3 extension.",
    tech: ["Next.js 16", "React 19", "JavaScript", "node:test"],
    github: "https://github.com/aayush-as69/vibex",
    liveDemo: "https://vibex-olive-pi.vercel.app/",
  },
  {
    name: "AegisRun",
    description:
      "Fail-closed execution harness for autonomous developer workflows with Docker sandboxing, sealed oracle tests, and hash-chained audit logs.",
    tech: ["JavaScript", "Docker", "PostgreSQL", "Sandbox"],
    github: "https://github.com/aayush-as69/AegisRun",
    liveDemo: null,
  },
  {
    name: "terrasync",
    description:
      "Gemini-assisted civic reporting with a server-side AI trust layer and row-locked MySQL workers — HackBase HackDays (Ed. 2).",
    tech: ["Python", "Flask", "MySQL", "Gemini", "Docker"],
    github: "https://github.com/aayush-as69/terrasync",
    liveDemo: null,
  },
  {
    name: "civicsync",
    description:
      "Early civic complaint intake and routing prototype with Flask and MySQL; superseded by TerraSync.",
    tech: ["Python", "Flask", "MySQL", "Gemini", "Docker"],
    github: "https://github.com/aayush-as69/civicsync",
    liveDemo: "https://civicsync-cdrs.onrender.com",
  },
  {
    name: "maskchat",
    description:
      "Original Socket.IO + PostgreSQL anonymous peer mentorship build that preceded the MaskChat MERN rebuild.",
    tech: ["JavaScript", "React", "Express", "Socket.IO", "PostgreSQL"],
    github: "https://github.com/aayush-as69/maskchat",
    liveDemo: "https://maskchat-nine.vercel.app/",
  },
];
