# AayushBuilds

**[Aayush Singh](https://github.com/aayush-as69)’s personal portfolio: selected software and applied AI projects, engineering case studies, and a printable résumé.**

[![Live site](https://img.shields.io/badge/live-aayushbuilds.vercel.app-111111)](https://aayushbuilds.vercel.app/)
![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?logo=nodedotjs&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Live site:** <https://aayushbuilds.vercel.app/>

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Routes](#routes)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Editing content](#editing-content)
- [Scripts](#scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Screenshots](#screenshots)
- [License](#license)

## Overview

AayushBuilds is a statically rendered Next.js site that presents Aayush’s projects as an interactive card collection, five small tools that run the rule at the centre of each main project, a list of claims that can be checked against their sources, a project list, and a detailed case study per project (a three-line summary, problem, solution, architecture, decisions, challenges, security notes, results and future work). A résumé page mirrors the downloadable single-page PDF and has a print layout.

All content is plain JavaScript data in `data/`, so updating the site means editing data files rather than components.

## Features

- **Project collection** on the homepage: a card deck you can drag, swipe, click or move with the arrow buttons, with a short description and a link to each case study. Opening a case study carries its card across to the new page where the browser supports it.
- **Five tools to try** on the homepage. Each runs a small JavaScript port of a rule from FlowForge, AnnSetu, Handover, BriefReady or BrandGuard (`lib/rules/`). The ports are tested against answers recorded from the original engines (`tests/fixtures/rule-parity.json`).
- **Checkable claims** at `/evidence`: every claim quotes a line in a public repository, pinned to one commit. Visitors can check the quotes in their own browser, and `npm run check:evidence` does the same from the command line.
- **Case studies** for every project in `data/projects.js`, statically generated at `/projects/[slug]`: a short version first, the tool itself for the five main projects, the system as a connected flow, claims to check, and per-project Open Graph images.
- **Project list** at `/projects`, with drifting landing-page previews (they pause on hover, on focus and with a button), a filter by technology that works by URL (`/projects?with=FastAPI`), and a “More on GitHub” list of related repositories.
- **Résumé** page with a PDF download and a print button; the PDF can be regenerated from the page.
- **Light and dark themes**: light by default, the toggle remembers the choice in `localStorage`, applied before first paint to avoid a flash.
- **SEO and link previews**: canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph/Twitter metadata and Person JSON-LD, all based on `NEXT_PUBLIC_SITE_URL`. Every page has its own preview picture, drawn at build time from the card artwork.
- **Accessibility**: skip link, keyboard-reachable controls, live regions for the card deck and the tools, reduced-motion support, and axe-core checks in the browser test suite.
- **Performance**: Server Components by default, self-hosted fonts via `next/font/local`, `next/image` with AVIF/WebP output.
- **Security headers** on every route: `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` (see `next.config.mjs`).

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) 15.5 (App Router) |
| UI | React 19, JavaScript/JSX only (TypeScript files are rejected by a unit test) |
| Styling | Global CSS design tokens in `app/globals.css`, CSS Modules for components |
| Fonts | Instrument Sans for text and a slimmed-down IM Fell Double Pica for questions and card titles (both self-hosted, OFL) |
| Linting | ESLint 9 with `eslint-config-next` |
| Tests | Node’s built-in test runner (`node --test`), Playwright and axe-core for browser checks |
| Hosting | Vercel |

## Routes

| Route | Content |
| --- | --- |
| `/` | Introduction, project collection (card deck), the five tools, checkable claims, about, skills, and contact |
| `/projects` | Project list with previews and a technology filter, plus related repositories on GitHub |
| `/projects/[slug]` | Statically generated case study with project links and previous/next navigation; unknown slugs return 404 |
| `/evidence` | Every checkable claim with its source, and what can’t be checked |
| `/resume` | Résumé with PDF download and print layout |
| `/sitemap.xml`, `/robots.txt` | Generated from `app/sitemap.js` and `app/robots.js` |

## Getting started

### Prerequisites

- Node.js 20 or later (Playwright 1.66 requires Node 20; Next.js 15 requires 18.18+)
- npm

### Install and run

```bash
git clone https://github.com/aayush-as69/aayushbuilds.git
cd aayushbuilds
npm ci
npm run dev
```

Open <http://localhost:3000>.

## Configuration

The site needs no environment variables to run. One optional variable is supported; copy the example to set it locally:

```bash
cp .env.example .env.local
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | `https://aayushbuilds.vercel.app` | Public site URL used for canonical links, the sitemap, `robots.txt` and Open Graph URLs |
| `CHROMIUM_EXECUTABLE_PATH` | No | — | Browser binary for the Playwright e2e tests and the PDF script (see `scripts/launch-browser.mjs`) |

## Editing content

| What | Where |
| --- | --- |
| Case studies (short version, copy, stack, architecture, links, screenshots) | `data/projects.js` (`projects`) |
| Related repositories on `/projects` | `data/projects.js` (`moreRepos`) |
| Profile, education, experience, hackathon entries, résumé data, and the skills list shown on the homepage and résumé | `data/site.js` |
| Homepage copy | `app/page.js` |
| The five questions and their introductions | `data/questions.js` |
| Claims and the source lines behind them | `data/evidence.js` |
| Card descriptions and artwork | `data/cards.js`, `public/cards/<slug>.webp` (350×350), with JPEG copies for share images in `assets/cards/` |
| Project screenshots | `public/projects/` |
| Résumé PDF | `public/Aayush-Singh-Resume.pdf` |

After changing résumé content, rebuild and regenerate the single-page PDF:

```bash
npm run build
node scripts/generate-resume-pdf.mjs   # starts `next start` on port 3198 and writes public/Aayush-Singh-Resume.pdf
```

The script fails if the PDF is not exactly one page.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Unit tests: data integrity, rule ports and evidence (`tests/unit`) |
| `npm run check:evidence` | Download every quoted source file and check each quote is on its line |
| `npm run test:e2e` | Browser tests against the production build (`tests/e2e`) |

## Testing

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

- **Unit tests** check that the codebase is JavaScript-only, that project slugs are unique and every case study is complete, that screenshot files exist, that every project has its own card artwork and description, that résumé projects link to existing case studies, that profile and repository links are well-formed, and that each rule port gives the same answers as the project it came from.
- **Browser tests** start `next start` on ports 3196 to 3199 (so run `npm run build` first) and check homepage keyboard navigation and theme persistence, the five tools, the evidence check, every case-study URL and 404s, the gallery and the technology filter, résumé print and PDF download, layouts from 320 to 1440 px, reduced motion, pages without JavaScript, and axe-core WCAG 2.x A/AA scans in both themes.

GitHub Actions runs the same steps, plus the evidence check, on every push to `main` and on pull requests (`.github/workflows/ci.yml`).

## Deployment

The site is hosted on Vercel at <https://aayushbuilds.vercel.app/>. There is no `vercel.json`; Vercel’s default Next.js settings apply (`npm run build`). Set `NEXT_PUBLIC_SITE_URL` in the Vercel project if the site moves to another domain. If the repository is connected to Vercel’s Git integration, pushes to `main` redeploy production.

## Project structure

```text
aayushbuilds/
├── app/
│   ├── layout.js               # root layout, fonts, metadata, theme init
│   ├── page.js                 # homepage
│   ├── globals.css             # design tokens and global styles
│   ├── projects/
│   │   ├── page.js             # project list
│   │   └── [slug]/             # case study + Open Graph image
│   ├── evidence/page.js        # every checkable claim
│   ├── resume/page.js          # résumé
│   ├── opengraph-image.jsx     # site Open Graph image
│   ├── sitemap.js, robots.js, not-found.js, icon.svg
├── components/
│   ├── tools/                  # the five homepage tools
│   ├── projects/               # gallery, filter, flow diagram, contents list
│   └── ...                     # Navbar, Footer, ProductEditions, QuoteCheck, ...
├── data/
│   ├── evidence.js             # claims and their sources
│   ├── questions.js            # the five questions on the homepage
│   ├── cards.js                # homepage card descriptions and artwork order
│   ├── projects.js             # case studies and related repos
│   └── site.js                 # profile, education, experience, résumé data
├── lib/rules/                  # rule ports behind the homepage tools
├── assets/                     # card artwork and fonts for the preview pictures
├── public/                     # fonts, project screenshots, card artwork, résumé PDF
├── scripts/
│   ├── generate-resume-pdf.mjs # regenerate the résumé PDF
│   └── launch-browser.mjs      # Playwright browser launcher used by tests/scripts
├── tests/
│   ├── unit/                   # node --test data integrity
│   └── e2e/                    # Playwright + axe-core
├── docs/screenshots/           # README screenshots
├── next.config.mjs, eslint.config.mjs, jsconfig.json
└── .env.example
```

## Screenshots

| Homepage | A homepage tool | Project list |
| --- | --- | --- |
| ![Homepage with the card deck](docs/screenshots/01-home.jpg) | ![AnnSetu’s matching rule, running in the page](docs/screenshots/02-tool.jpg) | ![Project list with drifting previews and a filter](docs/screenshots/03-projects.jpg) |

| Case study | Dark theme | Phone |
| --- | --- | --- |
| ![FlowForge case study](docs/screenshots/04-case-study.jpg) | ![Homepage in the dark theme](docs/screenshots/06-dark.jpg) | <img src="docs/screenshots/05-mobile.jpg" alt="Homepage on a phone" width="220"> |

## License

Code is released under the [MIT License](LICENSE). The fonts are licensed under the SIL Open Font License: [Instrument Sans](public/fonts/OFL-Instrument-Sans.txt) and [IM Fell Double Pica](public/fonts/OFL-IM-Fell-Double-Pica.txt), whose slimmed-down copies are renamed as that licence asks.
