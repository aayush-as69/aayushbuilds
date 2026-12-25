// Where the site lives. On Vercel this is whichever address the project has, so moving it needs no change here.
const onVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || (onVercel ? `https://${onVercel}` : "https://aayushbuilds-delta.vercel.app")
).replace(/\/$/, "");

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
  portfolioDisplay: siteUrl.replace(/^https?:\/\//, ""),
  github: "https://github.com/aayush-as69",
  githubHandle: "aayush-as69",
  linkedin: "https://www.linkedin.com/in/ays669",
  linkedinHandle: "ays669",
  resumePdf: "/Aayush-Singh-Resume.pdf",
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
];

export const experience = [
  {
    role: "Team Leader",
    org: "Team BitBenders",
    points: [
      "Led the team and the backend work on our hackathon and college projects.",
      "TerraSync — led the backend of an app that sends city complaints to the right department.",
      "CivicSync — rebuilt TerraSync as a larger app with work orders, deadlines and maps.",
      "MaskChat — led the team of four that built an anonymous chat app for students and mentors.",
    ],
  },
  {
    role: "Hackathon and independent projects",
    org: "STARTEND",
    points: [
      "FlowForge (Homingo Hackathon) — built on my own, and ranked 45th of 179 shortlisted teams. It takes an office purchase from request to invoice.",
      "AnnSetu (Winter Hacks, team of four) — worked on the backend and infrastructure of an app that brings leftover food to shelters.",
      "Handover (CodeFrontier Round 2) — built on my own. It helps someone new take over a project.",
      "BriefReady (CodeAstra, final round) — built on my own. It turns a messy client message into a clear brief.",
      "BrandGuard (CodeTitan Round 2) — built on my own. It checks adverts against a brand’s own rules.",
      "VoiceOps — my college capstone, built on my own. It answers customer questions by text or voice.",
      "Mentiq — a private study app that runs on the student’s own computer.",
    ],
  },
  {
    role: "Class Representative",
    org: "Galgotias College of Engineering and Technology",
    points: [
      "The day-to-day link between faculty and the batch, since 2026.",
      "Keep classmates up to date on schedules, deadlines and academic activities.",
    ],
  },
];

// Hackathon entries and coursework, listed on the résumé page.
export const entries = [
  { event: "Homingo Hackathon", project: "FlowForge", note: "Solo build · 45th of 179 shortlisted teams, 6,100+ participants", link: "/projects/flowforge" },
  { event: "Winter Hacks (WeMakeDevs × AWS)", project: "AnnSetu", note: "Team STARTEND, four of us · 17–20 Dec 2026", link: "/projects/annsetu" },
  { event: "CodeFrontier Hackathon", project: "Handover", note: "Team STARTEND, solo build · Round 2", link: "/projects/handover" },
  { event: "CodeAstra Hackathon", project: "BriefReady", note: "Team STARTEND, solo build · Final round", link: "/projects/briefready" },
  { event: "CodeTitan Hackathon", project: "BrandGuard", note: "Team STARTEND, solo build · Round 2", link: "/projects/brandguard" },
  { event: "HackBase HackDays (Edition 2)", project: "TerraSync", note: "Team BitBenders, backend and agent lead · Civic tech", link: "/projects/terrasync" },
  { event: "VibeX Codes", project: "VibeX Shield", note: "Cyber safety track · Next.js and a Chrome/Edge extension", link: "https://github.com/aayush-as69/vibex" },
  { event: "Academic capstone", project: "VoiceOps", note: "Solo build, registered as Team BitBenders · Nov 2026", link: "/projects/voiceops" },
];

// Dedicated human-toned résumé dataset matching the structured single-page layout.
export const resumeData = {
  objective:
    "Hi, I'm Aayush, a CSE student who loves turning ideas into working software, from the database to the deployed app. I'm most drawn to AI tools that people can actually check and trust, and I learn best by shipping real projects. Always happy to build something useful with people who enjoy making things.",
  skillCategories: [
    {
      name: "Languages",
      items: ["Python", "C", "JavaScript", "SQL", "HTML\u00a0/\u00a0CSS"],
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
  achievements: [
    { rank: 45, title: "45th of 179 shortlisted teams", detail: "Homingo Hackathon 2026 (6,100+ participants), with FlowForge, built solo", link: "https://hackathon.homingo.co.in/hackathons/edition-01/rankings" },
    { title: "Final round", detail: "CodeAstra India 2026, with BriefReady, built solo", link: "/projects/briefready" },
  ],
  projects: [
    {
      name: "FlowForge: Automate the Function, Not Just the Task",
      slug: "flowforge",
      period: "Dec 2026",
      summary:
        "A Next.js and FastAPI automation console backed by PostgreSQL that carries requests from plain-English intake to approved purchase orders. AI gathers market context, deterministic policy code picks the autonomy level, and every external tool call stays behind credit caps and audit logs. Budgets hold even when orders arrive at the same moment.",
      proof: ["Built solo", "500+ automated tests"],
    },
    {
      name: "AnnSetu: Surplus-Food Rescue Platform",
      slug: "annsetu",
      period: "Dec 2026",
      summary:
        "A Next.js and PostgreSQL platform that gets surplus food to shelters. I worked on the backend and infrastructure. It can split a batch between nearby shelters, sends a volunteer only after a shelter accepts, and confirms pickup and delivery with one-time codes. Row locks keep the same meals from being promised twice.",
      proof: ["Team of four, Winter Hacks", "280 automated tests"],
    },
    {
      name: "Handover: Evidence-Backed Knowledge Transfer",
      slug: "handover",
      period: "Nov–Dec 2026",
      summary:
        "A web app that helps a team hand a project over to someone new. Project context is usually scattered across notes, repos and chats; Handover gathers it into one record where every statement points back to its source quote, gets verified mechanically, and needs a person's approval before it is published.",
      proof: ["Built solo", "580+ automated tests"],
    },
    {
      name: "BriefReady: From Vague Request to Clear Brief",
      slug: "briefready",
      period: "Dec 2026",
      summary:
        "Turns messy client messages into honest briefs without guessing missing decisions. Every confirmed requirement quotes the client's exact words and position, and vague lines become clear questions to ask. On 66 sample requests, my rules engine passed all 589 checks; the best of two LLM setups passed 564.",
      proof: ["Built solo", "570+ automated tests"],
    },
    {
      name: "BrandGuard: Explainable Brand Governance",
      slug: "brandguard",
      period: "Nov–Dec 2026",
      summary:
        "Checks copy and images against a brand's approved rules and facts before launch. It flags mismatches in text and measured image pixels, shows the exact rule behind each finding, and leaves the final decision to a person.",
      proof: ["Built solo", "300+ automated tests"],
    },
    {
      name: "VoiceOps: Grounded Support by Text and Voice",
      slug: "voiceops",
      period: "Nov 2026",
      summary:
        "A FastAPI support agent for a fictional store. It answers from the store's policy documents by text or voice, and checks who is calling before it shares order details.",
      proof: ["Built solo", "Academic capstone"],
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
          text: "Gemini-assisted civic reporting platform built for HackBase HackDays (Edition\u00a02) with server-side AI validation.",
        },
        {
          name: "MaskChat",
          text: "Led a team of four building an anonymous peer mentorship platform that connects college students with verified senior mentors in real time.",
        },
      ],
    },
    {
      title: "Class Representative",
      org: "Galgotias College",
      period: "2026–Present",
      intro:
        "Day-to-day link between faculty and the batch, organising classmates around schedules, deadlines and academic activities.",
      bullets: [],
    },
  ],
};
