// Central site data — verified personal identity, human-toned copy,
// skills, experience, education, interests, and documented milestones.

export const profile = {
  name: "Aayush Singh",
  brand: "AayushBuilds",
  role: "Computer Science Engineering Student",
  subtitle: "Full-Stack & AI Systems Builder",
  tagline:
    "I build AI tools that show their evidence and keep humans in the loop.",
  location: "Greater Noida, Uttar Pradesh, India",
  shortLocation: "Greater Noida, Uttar Pradesh",
  phone: "+91 9140345967",
  email: "aayush669.as@gmail.com",
  portfolioDisplay: "aayushbuilds.vercel.app",
  github: "https://github.com/aayush-as69",
  githubHandle: "aayush-as69",
  linkedin: "https://www.linkedin.com/in/ays669",
  linkedinHandle: "ays669",
  resumePdf: "/Aayush-Singh-Resume.pdf",
};

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://aayushbuilds.vercel.app"
).replace(/\/$/, "");

export const navLinks = [
  { id: "projects", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export const hero = {
  eyebrow: "Aayush Singh · CSE Student · GCET (2025–2029)",
  titleTop: "I build AI tools that",
  titleAccent: "show their evidence.",
  copy: "Hi, I'm Aayush — a Computer Science student who enjoys turning ideas into working software, from the database schema to the deployed app. I'm most drawn to AI tools people can actually check and trust, where claims trace to real sources and a person makes the final call.",
  statusText: "Building in public · 18 public repositories on GitHub",
  consoleTabs: [
    {
      id: "identity",
      label: "profile",
      cmd: "whoami --verbose",
      rows: [
        { k: "engineer", v: "Aayush Singh (aayush-as69)" },
        { k: "focus", v: "Evidence-first AI systems & full-stack engineering" },
        { k: "pattern", v: "AI proposes -> Code verifies -> Human approves" },
        { k: "teams", v: "STARTEND (solo/team) · Team BitBenders (Backend Lead)" },
      ],
    },
    {
      id: "architecture",
      label: "boundaries",
      cmd: "cat ARCHITECTURE_PRINCIPLE",
      rows: [
        { k: "rule_01", v: "Treat LLM output and client inputs as untrusted data" },
        { k: "rule_02", v: "Verify quotes, positions, and rules mechanically" },
        { k: "rule_03", v: "Enforce RBAC, budgets, and audit logs on the server" },
        { k: "rule_04", v: "Ship deterministic fallbacks when APIs are offline" },
      ],
    },
    {
      id: "verification",
      label: "ci-checks",
      cmd: "git status --evidence",
      rows: [
        { k: "Handover", v: "FastAPI · PostgreSQL · Playwright E2E · pip-audit" },
        { k: "BriefReady", v: "Flask · Quote verifier · 603/603 synthetic checks" },
        { k: "FlowForge", v: "Next.js · FastAPI · PostgreSQL 16 CI · Docker" },
        { k: "BrandGuard", v: "Flask · Pillow/NumPy pixel checks · Python 3.11-3.13 CI" },
      ],
    },
  ],
};

export const about = {
  title: "Turning ideas into software you can trust.",
  paragraphs: [
    "Hi, I'm Aayush — a Computer Science Engineering student at Galgotias College of Engineering and Technology (2025–2029) who learns best by shipping real software, from database design to deployment.",
    "Too many AI tools ask users to take a confident paragraph on faith. I build the other way around: models can suggest or extract candidates, deterministic server code checks quotes, policies, and pixel rules, and a person stays in control of what actually gets published.",
    "Whether building solo under STARTEND or leading backend and agent architecture with Team BitBenders, I enjoy working closely with teammates on practical products backed by automated tests and honest documentation.",
  ],
  principles: [
    {
      label: "Check the evidence first",
      detail:
        "If an extracted claim, price, or guideline reference can't be verified in the source material, it gets flagged or dropped rather than guessed.",
    },
    {
      label: "Keep working when AI is offline",
      detail:
        "Rule-based fallbacks keep workflows usable when model keys are missing or external APIs time out.",
    },
    {
      label: "Put the rules on the server",
      detail:
        "Permissions, secret masking, CSRF protection, and audit trails live on the backend rather than trusting the browser.",
    },
  ],
  beyondCode:
    "When I step away from the editor, I enjoy hackathons and entrepreneurship challenges, weekend side projects, reading web novels, manga and sci-fi, and gaming to reset after a long debug session.",
};

export const education = {
  degree: "Bachelor of Technology (B.Tech) in CSE",
  school: "Galgotias College of Engineering and Technology",
  location: "Greater Noida, Uttar Pradesh",
  years: "2025–2029",
  leadership: "Class Representative · 2026–Present",
  prior: {
    credential: "Intermediate (12th)",
    school: "Lucknow Public Collegiate",
    years: "2023–2024",
    score: "Scored 83%",
  },
};

export const spokenLanguages = ["English", "Hindi"];

export const interests = [
  "Hackathons and entrepreneurship challenges",
  "Weekend side projects and AI experiments",
  "Reading web novels, manga and sci-fi",
  "Gaming",
];

export const quickFacts = [
  { label: "Location", value: "Greater Noida, Uttar Pradesh" },
  { label: "Languages", value: "English · Hindi" },
  { label: "Teams", value: "STARTEND · Team BitBenders" },
];

// Skills organized around real implementation evidence and linked dynamically to projects.
export const skillGroups = [
  {
    title: "Languages",
    icon: "code",
    blurb: "What I reach for to write backend services, interfaces, and queries.",
    items: [
      {
        label: "Python",
        evidence: "Backend APIs, deterministic verification engines, image checks, and pytest suites.",
        tech: ["Python"],
      },
      {
        label: "JavaScript (ES2022 / JSX)",
        evidence: "Full-stack Next.js/React interfaces, Express servers, and zero-TypeScript builds.",
        tech: ["JavaScript (JSX-only)", "JavaScript (no framework)", "Node.js"],
      },
      {
        label: "SQL",
        evidence: "Relational schemas, row-locked job queues, migrations, and audit records.",
        tech: ["PostgreSQL", "MySQL", "SQLite"],
      },
      {
        label: "HTML & CSS",
        evidence: "Accessible server-rendered templates, strict CSP styling, and responsive layouts.",
        tech: ["Jinja2", "Tailwind CSS"],
      },
      {
        label: "C",
        evidence: "Computer science coursework and foundational systems programming.",
        tech: [],
      },
    ],
  },
  {
    title: "Frontend",
    icon: "window",
    blurb: "Clean, accessible interfaces that stay readable on phones and desktops.",
    items: [
      {
        label: "Next.js",
        evidence: "App Router SSR/SSG apps, route handlers, SEO metadata, and API proxies.",
        tech: ["Next.js", "Next.js 15", "Next.js 16"],
      },
      {
        label: "React",
        evidence: "Workflow inspectors, adaptive learning views, and real-time chat rooms.",
        tech: ["React", "React 19"],
      },
      {
        label: "Tailwind CSS",
        evidence: "Token-driven dark and light themes with responsive grid layouts.",
        tech: ["Tailwind CSS"],
      },
      {
        label: "Vanilla JS & Jinja2",
        evidence: "Zero-build browser modules and strict-CSP server-rendered views.",
        tech: ["JavaScript (no framework)", "Jinja2"],
      },
    ],
  },
  {
    title: "Backend",
    icon: "server",
    blurb: "APIs, workflow engines, and real-time servers.",
    items: [
      {
        label: "FastAPI",
        evidence: "Typed REST backends, background workflow runners, and Pydantic validation.",
        tech: ["FastAPI"],
      },
      {
        label: "Flask",
        evidence: "Rule engines, server-rendered governance workspaces, and citizen portals.",
        tech: ["Flask"],
      },
      {
        label: "Node.js & Express",
        evidence: "REST services, auth middleware, matching queues, and test runners.",
        tech: ["Node.js", "Express"],
      },
      {
        label: "Socket.IO",
        evidence: "Authenticated real-time rooms with membership re-checks on every send.",
        tech: ["Socket.IO"],
      },
    ],
  },
  {
    title: "Databases",
    icon: "database",
    blurb: "Where application state, audit trails, and retrieval indexes live.",
    items: [
      {
        label: "PostgreSQL",
        evidence: "Workflow leases, immutable releases, hash-chained audit logs, and CI tests.",
        tech: ["PostgreSQL"],
      },
      {
        label: "MySQL",
        evidence: "Civic issue lifecycle, SLA policy snapshots, and row-locked job queues.",
        tech: ["MySQL"],
      },
      {
        label: "MongoDB & Mongoose",
        evidence: "Persisted matching queues, mentor verification, and moderation logs.",
        tech: ["MongoDB", "Mongoose"],
      },
      {
        label: "pgvector",
        evidence: "Semantic policy retrieval combined with lexical keyword matching.",
        tech: ["pgvector"],
      },
      {
        label: "SQLAlchemy & Drizzle ORM",
        evidence: "Schema management, Alembic/Drizzle migrations, and parameterized queries.",
        tech: ["SQLAlchemy", "Drizzle ORM", "Alembic"],
      },
      {
        label: "SQLite",
        evidence: "Self-contained local development and offline test suites.",
        tech: ["SQLite"],
      },
    ],
  },
  {
    title: "AI & ML",
    icon: "brain",
    blurb: "Retrieval-grounded models checked by deterministic code.",
    items: [
      {
        label: "Grounded LLM Integrations",
        evidence: "Gemini, Anthropic, and OpenAI-compatible models restricted to proposal roles.",
        tech: ["OpenAI-compatible LLM", "Gemini API", "Anthropic API", "Gemini / OpenAI"],
      },
      {
        label: "Deterministic Verifiers",
        evidence: "Exact quote position checks, rule citation validators, and price verification.",
        tech: ["Python", "Flask", "FastAPI"],
      },
      {
        label: "TF-IDF & Lexical RAG",
        evidence: "Explainable cosine-similarity and policy-version retrieval over local corpora.",
        tech: ["TF-IDF RAG", "pgvector"],
      },
      {
        label: "Speech STT / TTS",
        evidence: "Gnani.ai voice adapters with browser microphone capture and batch audio.",
        tech: ["Gnani.ai STT / TTS"],
      },
    ],
  },
  {
    title: "Infrastructure",
    icon: "wrench",
    blurb: "Containers, migrations, CI pipelines, and live hosting.",
    items: [
      {
        label: "Docker",
        evidence: "Multi-container local stacks and immutable non-root production images.",
        tech: ["Docker"],
      },
      {
        label: "GitHub Actions CI",
        evidence: "Automated lint, build, SQLite/PostgreSQL test matrices, and pip-audit.",
        tech: ["GitHub Actions"],
      },
      {
        label: "Vercel & Render",
        evidence: "Production web hosting, serverless entrypoints, and health-checked blueprints.",
        tech: ["Vercel", "Render"],
      },
      {
        label: "Gunicorn & Alembic",
        evidence: "WSGI app serving and versioned relational schema migrations.",
        tech: ["Gunicorn", "Alembic"],
      },
    ],
  },
  {
    title: "Testing & Security",
    icon: "shield",
    blurb: "How I verify my code works and keep untrusted input safely contained.",
    items: [
      {
        label: "Pytest & Playwright",
        evidence: "Unit, API, evaluation corpus, and headless Chromium E2E test suites.",
        tech: ["Pytest", "Playwright"],
      },
      {
        label: "axe-core & node:test",
        evidence: "Automated WCAG accessibility checks and zero-dependency JS test suites.",
        tech: ["axe-core", "node:test"],
      },
      {
        label: "RBAC, CSRF & CSP",
        evidence: "HttpOnly sessions, role clearances, strict CSP, and separation of duties.",
        tech: ["FastAPI", "Flask", "Express"],
      },
      {
        label: "Secret Redaction & Image Checks",
        evidence: "Pattern masking before LLM calls and Pillow/NumPy pixel contrast verification.",
        tech: ["Pillow", "NumPy"],
      },
    ],
  },
];

export const experience = [
  {
    role: "Team Leader · Backend & Agent Architecture",
    org: "Team BitBenders",
    track: "Team Leadership & Hackathons",
    period: "HackBase HackDays (Ed. 2) · Team Builds",
    points: [
      "Led backend and agent architecture across our team's hackathon builds and capstone prototypes.",
      "TerraSync — built the Flask + MySQL backend, Gemini advisory trust policy, row-locked SMS/escalation workers, and 24 offline unit tests.",
      "CivicSync — shipped an earlier lightweight Flask civic complaint prototype before evolving the architecture into TerraSync.",
      "VoiceOps — ZentroMart — built the FastAPI TF-IDF support assistant on my own as a capstone, with caller verification and 113 automated tests.",
    ],
    tags: ["Python", "Flask", "FastAPI", "MySQL", "Gemini API", "Pytest"],
  },
  {
    role: "Independent & Hackathon Systems Builder",
    org: "STARTEND & Personal Open Source",
    track: "Independent Engineering",
    period: "github.com/aayush-as69",
    points: [
      "Handover (CodeFrontier Round 2) — built a FastAPI + PostgreSQL knowledge-transfer app solo with secret masking, quote checks, and Playwright E2E CI.",
      "BriefReady (CodeAstra Round 2) — built a zero-database Flask intake verifier solo, passing 603/603 synthetic evaluation checks plus axe-core audits.",
      "FlowForge (Homingo Hackathon) — built Next.js + FastAPI procurement workflows with Level 1/2/3 autonomy, Olostep price checks, and Crustdata credit caps.",
      "BrandGuard (CodeTitan Round 2) — built brand governance with deterministic rules, Pillow/NumPy pixel checks, and ~225–285 automated tests.",
      "MaskChat & Mentiq — shipped privacy-first MERN campus mentorship and an adaptive Class 10 Physics tutor in Next.js + Drizzle.",
    ],
    tags: ["Next.js", "FastAPI", "PostgreSQL", "Docker", "Playwright", "GitHub Actions"],
  },
  {
    role: "Class Representative",
    org: "Galgotias College of Engineering and Technology",
    track: "Campus Leadership",
    period: "2026–Present · B.Tech CSE (2025–2029)",
    points: [
      "Day-to-day link between faculty and the batch, helping keep communication clear in both directions.",
      "Organise classmates around schedules, submission deadlines, and academic activities.",
    ],
    tags: ["Leadership", "Coordination", "Communication"],
  },
];

// Strictly verified hackathon builds, academic credentials, and repository milestones.
export const credentials = [
  {
    kind: "Education",
    title: "B.Tech in CSE & Intermediate (12th)",
    issuer: "Galgotias College of Engineering and Technology · Lucknow Public Collegiate",
    meta: "2025–2029 · 83% (12th)",
    detail:
      "Pursuing B.Tech in Computer Science Engineering (Class Representative, 2026–Present) after scoring 83% in Intermediate (2023–2024).",
    link: null,
    linkLabel: null,
  },
  {
    kind: "Hackathon · Round 2",
    title: "CodeFrontier Hackathon — Handover",
    issuer: "Team STARTEND (Solo Build)",
    meta: "Round 2: The Build",
    detail:
      "FastAPI & PostgreSQL knowledge-transfer platform with secret masking, mechanical quote verification, and SQLite + PostgreSQL 16 CI.",
    link: "/projects/handover",
    linkLabel: "Read case study",
  },
  {
    kind: "Hackathon · Round 2",
    title: "CodeAstra Hackathon — BriefReady",
    issuer: "Team STARTEND (Solo Build)",
    meta: "Round 2 Build",
    detail:
      "Zero-storage Flask client intake verifier achieving 603/603 passing checks across 66 synthetic requests and 6 replies, plus axe-core tests.",
    link: "/projects/briefready",
    linkLabel: "Read case study",
  },
  {
    kind: "Hackathon · Round 2",
    title: "CodeTitan Hackathon — BrandGuard",
    issuer: "Team STARTEND",
    meta: "Round 2: The Build",
    detail:
      "Explainable brand review workspace combining deterministic rules, Pillow/NumPy pixel checks, and verified AI findings across Python 3.11–3.13 CI.",
    link: "/projects/brandguard",
    linkLabel: "Read case study",
  },
  {
    kind: "Hackathon Build",
    title: "Homingo Hackathon — FlowForge",
    issuer: "Team STARTEND",
    meta: "Workflow & Agent Track",
    detail:
      "Next.js + FastAPI + PostgreSQL workflow console with Level 1/2/3 autonomy, Olostep web price checks, and Crustdata credit budgets.",
    link: "/projects/flowforge",
    linkLabel: "Read case study",
  },
  {
    kind: "Hackathon Build",
    title: "HackBase HackDays (Edition 2) — TerraSync",
    issuer: "Team BitBenders (Backend & Agent Lead)",
    meta: "Civic Tech",
    detail:
      "Flask + MySQL civic complaint lifecycle platform with schema-validated Gemini triage, row-locked SMS workers, and 24 offline unit tests.",
    link: "/projects/terrasync",
    linkLabel: "Read case study",
  },
  {
    kind: "Hackathon Build",
    title: "VibeX Codes (Track 3: Cyber Safety) — VibeX Shield",
    issuer: "VibeX Codes",
    meta: "Next.js · Manifest V3",
    detail:
      "Deterministic link, scam-message, and code scanner paired with a Chrome/Edge extension and node:test verification suite.",
    link: "https://github.com/aayush-as69/vibex",
    linkLabel: "View repository",
  },
  {
    kind: "Capstone Evaluation",
    title: "VoiceOps — ZentroMart Retrieval Evaluation",
    issuer: "Academic Capstone Prototype",
    meta: "Oct 2026 Practice Run",
    detail:
      "Recorded 52/52 (100%) on the practice RAG benchmark vs. 11/52 (21.1%) LLM-only baseline, 90/90 Recall@5, and 113 passing tests.",
    link: "/projects/voiceops",
    linkLabel: "Read case study",
  },
];

// Dedicated human-toned résumé dataset matching the structured single-page layout.
export const resumeData = {
  objective:
    "Hi, I'm Aayush, a CSE student who loves turning ideas into working software, from the database to the deployed app. I'm most drawn to AI tools that people can actually check and trust, and I learn best by shipping real projects. Always happy to build something useful with people who enjoy making things.",
  skillCategories: [
    {
      name: "Languages",
      items: ["Python", "C", "JavaScript", "SQL", "HTML / CSS"],
    },
    {
      name: "Frontend",
      items: ["React", "Next.js", "Tailwind CSS"],
    },
    {
      name: "Backend",
      items: ["FastAPI", "Flask", "Node.js", "Express"],
    },
    {
      name: "Databases",
      items: ["PostgreSQL", "MySQL", "MongoDB"],
    },
    {
      name: "AI",
      items: ["RAG", "Gemini API", "Quote Verifiers"],
    },
    {
      name: "Tools",
      items: ["Git", "Docker", "GitHub Actions", "Playwright"],
    },
  ],
  projects: [
    {
      name: "Handover: Evidence-Backed Knowledge Transfer",
      slug: "handover",
      period: "Nov–Dec 2026",
      summary:
        "A web app that helps a team hand a project over to someone new. Project context is usually scattered across notes, repos and chats; Handover gathers it into one record where every statement points back to its source quote, gets verified mechanically, and needs a person's approval before it is published.",
    },
    {
      name: "BriefReady: From Vague Request to Clear Brief",
      slug: "briefready",
      period: "Dec 2026",
      summary:
        "Turns messy client messages into honest briefs without guessing missing decisions. Every confirmed requirement quotes the client's exact words and position, vague lines become clear questions to ask, and the rules engine passes 603/603 checks alongside automated accessibility tests.",
    },
    {
      name: "FlowForge: Automate the Function, Not Just the Task",
      slug: "flowforge",
      period: "Dec 2026",
      summary:
        "A Next.js and FastAPI automation console backed by PostgreSQL that carries requests from plain-English intake to approved purchase orders. AI gathers market context, deterministic policy code picks the autonomy level, and every external tool call stays behind credit caps and audit logs.",
    },
    {
      name: "BrandGuard: Explainable Brand Governance",
      slug: "brandguard",
      period: "Nov–Dec 2026",
      summary:
        "Checks copy and images against a brand's approved rules and facts before launch. It flags mismatches in text and measured image pixels, shows the exact rule behind each finding, leaves the final decision to a person, and is backed by over 225 automated tests in CI.",
    },
  ],
  leadership: [
    {
      title: "Team Leader",
      org: "Team BitBenders",
      period: "2026",
      intro:
        "Led backend and agent architecture across our team's hackathon builds and capstone prototypes.",
      bullets: [
        {
          name: "TerraSync",
          text: "Gemini-assisted civic reporting platform built for HackBase HackDays (Edition 2) with server-side AI validation.",
        },
        {
          name: "VoiceOps",
          text: "AI voice and text customer-support capstone built on my own, evaluated on retrieval accuracy and caller checks.",
        },
        {
          name: "MaskChat",
          text: "Anonymous peer mentorship platform connecting college students with verified senior mentors in real time.",
        },
      ],
    },
    {
      title: "Class Representative",
      org: "Galgotias College of Engineering and Technology",
      period: "2026–Present",
      intro:
        "Day-to-day link between faculty and the batch, organising classmates around schedules, deadlines and academic activities.",
      bullets: [],
    },
  ],
};
