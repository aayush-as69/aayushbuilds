export const profile = {
  name: "Aayush Singh",
  brand: "AayushBuilds",
  role: "Computer Science Engineering Student",
  subtitle: "Full-Stack & AI Systems Builder",
  tagline:
    "I build AI tools that show their evidence and keep humans in the loop.",
  location: "Greater Noida, Uttar Pradesh, India",
  shortLocation: "Greater Noida, Uttar Pradesh",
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

export const experience = [
  {
    role: "Team Leader · Backend & Agent Architecture",
    org: "Team BitBenders",
    track: "Team Leadership & Hackathons",
    period: "HackBase HackDays (Ed. 2) · Team Builds",
    points: [
      "Led backend and agent architecture across our team's hackathon and college projects.",
      "TerraSync — built the Flask + MySQL backend, Gemini advisory trust policy, and row-locked SMS and escalation workers.",
      "CivicSync — rebuilt TerraSync as a larger Flask + MySQL municipal operations app with work orders, SLA tracking, and ward maps.",
      "MaskChat — led a college team of four building privacy-first MERN campus mentorship, with a persisted matching queue and real-time chat.",
    ],
    tags: ["Python", "Flask", "FastAPI", "MySQL", "Gemini API", "Pytest"],
  },
  {
    role: "Independent & Hackathon Systems Builder",
    org: "STARTEND & Personal Open Source",
    track: "Independent Engineering",
    period: "github.com/aayush-as69",
    points: [
      "FlowForge (Homingo Hackathon) — built Next.js + FastAPI procurement workflows solo, with Level 1/2/3 autonomy, Olostep price checks, Crustdata credit caps, and three-way invoice matching.",
      "AnnSetu (Winter Hacks, team of four) — worked on backend and infrastructure for a surplus-food rescue app with row-locked meal reservations, one-time handover codes, and private S3 evidence files.",
      "Handover (CodeFrontier Round 2) — built a FastAPI + PostgreSQL knowledge-transfer app solo with secret masking, quote checks, and Playwright E2E CI.",
      "BriefReady (CodeAstra Round 2) — built a zero-database Flask intake verifier solo, passing 693/693 synthetic evaluation checks plus axe-core audits.",
      "BrandGuard (CodeTitan Round 2) — built brand governance with deterministic rules, Pillow/NumPy pixel checks, and Playwright browser tests.",
      "VoiceOps — ZentroMart — built the FastAPI TF-IDF support assistant on my own as a capstone, with caller verification before order details are shared.",
      "Mentiq — built a local-first adaptive study app in Next.js + Drizzle.",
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
    kind: "Hackathon Build",
    title: "Winter Hacks (WeMakeDevs × AWS) — AnnSetu",
    issuer: "Team STARTEND (Team of Four)",
    meta: "Team of four · 17–20 Dec 2026",
    detail:
      "Next.js + PostgreSQL surplus-food rescue app with explained shelter matching, row-locked meal reservations, one-time handover codes, and 280 passing tests. I worked on backend and infrastructure.",
    link: "/projects/annsetu",
    linkLabel: "Read case study",
  },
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
      "Zero-storage Flask client intake verifier passing 693/693 checks across 74 synthetic requests and 8 replies, plus axe-core tests.",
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
    issuer: "Team STARTEND (Solo Build)",
    meta: "Solo Build · Business Automation",
    detail:
      "Next.js + FastAPI + PostgreSQL workflow console with Level 1/2/3 autonomy, Olostep web price checks, Crustdata credit budgets, and three-way matching of orders, deliveries, and invoices.",
    link: "/projects/flowforge",
    linkLabel: "Read case study",
  },
  {
    kind: "Hackathon Build",
    title: "HackBase HackDays (Edition 2) — TerraSync",
    issuer: "Team BitBenders (Backend & Agent Lead)",
    meta: "Civic Tech",
    detail:
      "Flask + MySQL civic complaint lifecycle platform with schema-validated Gemini triage, row-locked SMS workers, and SLA tracking.",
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
    meta: "Nov 2026 Practice Run",
    detail:
      "52/52 on the course's practice questions, against 11/52 for the same LLM without documents. The agent was tuned on those questions, so unseen ones may score lower.",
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
      items: ["LLM APIs (Gemini, OpenAI-compatible)", "RAG"],
    },
    {
      name: "Tools",
      items: ["Git", "Docker", "GitHub Actions", "Playwright"],
    },
  ],
  projects: [
    {
      name: "FlowForge: Automate the Function, Not Just the Task",
      slug: "flowforge",
      period: "Dec 2026",
      summary:
        "A Next.js and FastAPI automation console backed by PostgreSQL that carries requests from plain-English intake to approved purchase orders. AI gathers market context, deterministic policy code picks the autonomy level, and every external tool call stays behind credit caps and audit logs.",
    },
    {
      name: "AnnSetu: Surplus-Food Rescue Platform",
      slug: "annsetu",
      period: "Dec 2026",
      summary:
        "A Next.js and PostgreSQL platform that gets surplus food to shelters, built by a team of four for the Winter Hacks hackathon; I worked on the backend and infrastructure. It can split a batch between nearby shelters, sends a volunteer only after a shelter accepts, and confirms pickup and delivery with one-time codes.",
    },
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
        "Turns messy client messages into honest briefs without guessing missing decisions. Every confirmed requirement quotes the client's exact words and position, vague lines become clear questions to ask, and the rules engine is tested against synthetic client requests alongside automated accessibility checks.",
    },
    {
      name: "BrandGuard: Explainable Brand Governance",
      slug: "brandguard",
      period: "Nov–Dec 2026",
      summary:
        "Checks copy and images against a brand's approved rules and facts before launch. It flags mismatches in text and measured image pixels, shows the exact rule behind each finding, leaves the final decision to a person, and is backed by automated tests in CI.",
    },
    {
      name: "VoiceOps: Grounded Support by Text and Voice",
      slug: "voiceops",
      period: "Nov 2026",
      summary:
        "My solo academic capstone: a FastAPI support agent for a fictional store. It answers from the store's policy documents by text or voice, and checks who is calling before it shares order details.",
    },
  ],
  leadership: [
    {
      title: "Team Leader",
      org: "Team BitBenders",
      period: "2026",
      intro:
        "Led backend and agent architecture across our team's hackathon and college projects.",
      bullets: [
        {
          name: "TerraSync",
          text: "Gemini-assisted civic reporting platform built for HackBase HackDays (Edition 2) with server-side AI validation.",
        },
        {
          name: "MaskChat",
          text: "Led a team of four building an anonymous peer mentorship platform that connects college students with verified senior mentors in real time.",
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
