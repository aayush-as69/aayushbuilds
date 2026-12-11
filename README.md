# AayushBuilds

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![JavaScript Only](https://img.shields.io/badge/Codebase-JavaScript_%2F_JSX-F7DF1E?logo=javascript&logoColor=black)](jsconfig.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Personal engineering portfolio of **Aayush Singh** — showcasing AI tools that link claims to verifiable evidence, deterministic policy engines, and full-stack software across Python, Next.js, and PostgreSQL.

**Live site:** [aayushbuilds.vercel.app](https://aayushbuilds.vercel.app)

---

## Screenshots

| Hero & Interactive Console | Project Explorer | Engineering Case Study |
|---|---|---|
| ![Hero and engineering console](docs/screenshots/01-hero.png) | ![Filterable project explorer](docs/screenshots/02-projects.png) | ![Handover case study](docs/screenshots/03-case-study.png) |

---

## Features

- **Matrix Boot Intro & Reduced-Motion Support:** Fast terminal boot screen (`~950ms` desktop, `~700ms` compact) with a keyboard-accessible **Skip intro** button, `Escape` shortcut, per-session storage skip, deep-link bypass, and immediate skip under `prefers-reduced-motion: reduce`.
- **Interactive Hero Console:** Tabbed developer terminal (`profile`, `boundaries`, `ci-checks`) with ARIA roving-tabindex keyboard navigation alongside direct **Explore Projects** and **Download Résumé** CTAs.
- **Filterable Project Explorer:** Filter 11 verified builds across categories (`AI & Agents`, `Full-Stack Applications`, `Automation`, `Developer Tools`, `Civic Technology`) or search by problem domain and stack with live counts and resettable empty states.
- **Engineering Case Studies (`/projects/[slug]`):** Dedicated statically generated pages covering Problem, Solution, System Flow & Trust Boundaries diagram, Engineering Decisions, Challenges, Security & Reliability, Verified Results, and Retrospective / Next Steps.
- **Evidence-Linked Technical Stack:** Skills organized across seven disciplines (`Languages`, `Frontend`, `Backend`, `Databases`, `AI & ML`, `Infrastructure`, `Testing & Security`) with clickable links to the projects that use them.
- **Experience & Verified Milestones:** Timeline separating Team BitBenders leadership, STARTEND / independent builds, and campus Class Representative work, plus curated hackathon and academic entries linked to their sources.
- **Server-Cached GitHub Integration:** Server-side GitHub API sync (`revalidate = 3600`) with timeout protection, rate-limit handling, in-memory stale-cache fallback, and curated offline fallback without exposing credentials to the client.
- **Printable & Downloadable Résumé (`/resume`):** ATS-clean HTML résumé route paired with a generated PDF (`public/Aayush-Singh-Resume.pdf`).
- **Accessibility & Technical SEO:** Dark and light themes with persisted preference, WCAG 2.2 AA compliance verified via `axe-core`, dynamic Open Graph images for home and every case study, JSON-LD structured data, `sitemap.xml`, and `robots.txt`.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** JavaScript & JSX exclusively (zero TypeScript)
- **Styling:** Tailwind CSS 3 with custom CSS design tokens
- **Icons:** Lucide React & inlined brand SVG marks
- **Testing & QA:** Node built-in test runner (`node:test`), Playwright, `axe-core`, ESLint

---

## Architecture

- **Server Components by default:** `app/page.js`, `app/projects/[slug]/page.js`, `app/resume/page.js`, `components/Skills.jsx`, `components/About.jsx`, `components/Experience.jsx`, `components/Credentials.jsx`, and `components/GithubSection.jsx` render on the server.
- **Focused Client Islands:** Interactivity is scoped strictly to `MatrixLoader.jsx`, `Navbar.jsx`, `ThemeToggle.jsx`, `Hero.jsx` (EvidenceConsole), `Projects.jsx` (Explorer filters/search), `Contact.jsx` (clipboard copy), `PrintResumeButton.jsx`, `Reveal.jsx`, and `BackToTop.jsx`.
- **Single Source of Truth:** All copy, skills, experience, and case studies live in `data/site.js` and `data/projects.js`, while pure filter and GitHub helpers sit in `lib/`.

---

## Local Development

**Prerequisites:** Node.js `>= 20` and npm.

```bash
git clone https://github.com/aayush-as69/aayushbuilds.git
cd aayushbuilds
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

Copy `.env.example` to `.env.local` if you want custom values:

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical base URL for Open Graph tags, `sitemap.xml`, and `robots.txt` (defaults to `https://aayushbuilds.vercel.app`) |
| `GITHUB_TOKEN` | Optional | Server-only GitHub token to raise API rate limits for `lib/github.js` (never exposed to client bundles) |

---

## Testing & Verification

```bash
# Lint source, tests, and scripts
npm run lint

# Run unit tests (data integrity, JavaScript-only rule, GitHub fallback, project filtering)
npm test

# Build optimized production bundle
npm run build

# Run Playwright E2E, responsive layout, Web Vitals, and WCAG 2.2 AA axe-core audits
npm run test:e2e

# Regenerate public/Aayush-Singh-Resume.pdf from the /resume route after data edits
node scripts/generate-resume-pdf.mjs
```

> Note: `npm run test:e2e` starts a production Next.js server against `.next` — run `npm run build` before `npm run test:e2e`.

---

## Deployment

Deploy directly to Vercel or any Node.js host supporting Next.js App Router:

```bash
npm ci
npm run build
npm start
```

Set `NEXT_PUBLIC_SITE_URL` (and optionally `GITHUB_TOKEN`) in your host's environment configuration.

---

## Project Structure

```text
aayushbuilds/
├── app/
│   ├── globals.css              # Design tokens, dark/light themes, print & reduced-motion rules
│   ├── icon.svg                 # Vector favicon
│   ├── layout.js                # Fonts, metadata, pre-paint theme & boot-skip script
│   ├── not-found.js             # Branded 404 route
│   ├── opengraph-image.jsx      # Generated homepage OG preview
│   ├── page.js                  # Homepage composition + Person JSON-LD
│   ├── projects/[slug]/         # Static case study routes & dynamic OG images
│   ├── resume/page.js           # Printable HTML résumé
│   ├── robots.js                # Robots directive
│   └── sitemap.js               # XML sitemap
├── components/                  # Server and client UI components
├── data/
│   ├── projects.js              # 11 engineering case studies + secondary repos
│   └── site.js                  # Profile, navigation, skills, experience, credentials
├── docs/screenshots/            # Verified portfolio screenshots
├── lib/
│   ├── github.js                # Server-side GitHub API client with cache & fallback
│   └── projectFilter.js         # Pure project search & category filter helper
├── public/
│   ├── Aayush-Singh-Resume.pdf  # Generated PDF résumé
│   └── projects/*.webp          # Project preview screenshots
├── scripts/
│   ├── generate-resume-pdf.mjs  # Generates PDF résumé from /resume via Chromium
│   └── launch-browser.mjs       # Playwright / local Chrome launcher helper
└── tests/
    ├── unit/                    # Data integrity, GitHub API, and filter unit tests
    └── e2e/                     # Playwright E2E, responsive, and axe-core WCAG AA tests
```

---

## License

Released under the [MIT License](LICENSE) © 2026 Aayush Singh.
