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

// The year so far, month by month: hackathons, college work and what came out of them. `rank` gets a medal.
export const year = [
  { month: "October", name: "TerraSync", event: "HackBase HackDays, Edition 2", note: "Led the backend for Team BitBenders", link: "/projects/terrasync" },
  { month: "October", name: "MaskChat", event: "College mini project", note: "Led a team of four", link: "/projects/maskchat" },
  { month: "October", name: "Meetloop", event: "Four-hour hackathon", note: "A working prototype", link: "/projects/meetloop" },
  { month: "November", name: "VoiceOps", event: "College capstone", note: "Built solo, registered as Team BitBenders", link: "/projects/voiceops" },
  { month: "November", name: "Handover", event: "CodeFrontier Hackathon", note: "Built solo · Round\u00a02", link: "/projects/handover" },
  { month: "November", name: "BrandGuard", event: "CodeTitan Hackathon", note: "Built solo · Round\u00a02", link: "/projects/brandguard" },
  { month: "November", name: "VibeX Shield", event: "VibeX Codes, cyber safety track", note: "A web app and a browser extension", link: "https://github.com/aayush-as69/vibex" },
  { month: "December", name: "FlowForge", event: "Homingo Hackathon", note: "Built solo · 45th of 179 shortlisted teams", link: "/projects/flowforge", rank: 45 },
  { month: "December", name: "BriefReady", event: "CodeAstra India", note: "Built solo · Final round", link: "/projects/briefready", final: true },
  { month: "December", name: "AnnSetu", event: "Winter Hacks", note: "Team of four, 17–20\u00a0Dec", link: "/projects/annsetu" },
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
