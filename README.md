# AayushBuilds

**[Aayush Singh](https://github.com/aayush-as69)’s personal portfolio: what I’ve built, explained in plain words, and a printable résumé.**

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

AayushBuilds is a statically rendered Next.js site that presents Aayush’s projects as an interactive card collection, a short list of the main ones, and a page for each. The pages are written for people who don’t code: what the project is, the problem, how it works in four steps, what I learned and where it is now. The technical side lives in each project’s own repository. A résumé page mirrors the downloadable single-page PDF and has a print layout.

All content is plain JavaScript data in `data/`, so updating the site means editing data files rather than components.

## Features

- **Project collection** on the homepage: a card deck you can drag, swipe, click or move with the arrow buttons. Opening a project carries its card across to the new page where the browser supports it.
- **A page for every project** in `data/projects.js`, statically generated at `/projects/[slug]`. A unit test keeps the writing short and free of technical terms.
- **Project list** at `/projects`, with drifting landing-page previews (they pause on hover, on focus and with a button), a filter by technology that works by URL (`/projects?with=FastAPI`), and a “More on GitHub” list.
- **Résumé** page with a PDF download and a print button; the PDF can be regenerated from the page.
- **Light and dark themes**: light by default, the toggle remembers the choice in `localStorage`, applied before first paint to avoid a flash.
- **SEO and link previews**: canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph/Twitter metadata and Person JSON-LD, all based on `NEXT_PUBLIC_SITE_URL`. Every page has its own preview picture, drawn at build time from the card artwork.
- **Accessibility**: skip link, keyboard-reachable controls, a live region for the card deck, reduced-motion support, and axe-core checks in the browser test suite.
- **Performance**: Server Components by default, self-hosted fonts via `next/font/local`, `next/image` with AVIF/WebP output.
- **Security headers** on every route: `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` (see `next.config.mjs`).

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) 15.5 (App Router) |
| UI | React 19, JavaScript/JSX only (TypeScript files are rejected by a unit test) |
| Styling | Global CSS design tokens in `app/globals.css`, CSS Modules for components |
| Fonts | Instrument Sans for text and a slimmed-down IM Fell Double Pica for card titles (both self-hosted, OFL) |
| Linting | ESLint 9 with `eslint-config-next` |
| Tests | Node’s built-in test runner (`node --test`), Playwright and axe-core for browser checks |
| Hosting | Vercel |

## Routes

| Route | Content |
| --- | --- |
| `/` | Introduction, project collection (card deck), main projects, about, skills, and contact |
| `/projects` | Project list with previews and a technology filter, plus related repositories on GitHub |
| `/projects/[slug]` | One project in plain words, with its links and previous/next navigation; unknown slugs return 404 |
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
| Projects (description, steps, what I learned, links, screenshots) | `data/projects.js` (`projects`; `featured: true` puts one on the homepage) |
| Other repositories on `/projects` | `data/projects.js` (`moreRepos`) |
| Profile, education, experience, hackathon entries, résumé data, and the skills list shown on the homepage and résumé | `data/site.js` |
| Homepage copy | `app/page.js` |
| Card artwork | `public/cards/<slug>.webp` (350×350), with JPEG copies for share images in `assets/cards/` |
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
| `npm test` | Unit tests: project data, plain writing and card artwork (`tests/unit`) |
| `npm run test:e2e` | Browser tests against the production build (`tests/e2e`) |

## Testing

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

- **Unit tests** check that the codebase is JavaScript-only, that every project has a unique page, card, screenshot and working links, that each one is explained in a few short sentences without technical terms, and that résumé projects lead to a project page.
- **Browser tests** start `next start` on ports 3196 to 3199 (so run `npm run build` first) and check homepage keyboard navigation and theme persistence, the card deck, every project page and 404s, the gallery and the technology filter, résumé print and PDF download, layouts from 320 to 1440 px, reduced motion, pages without JavaScript, and axe-core WCAG 2.x A/AA scans in both themes.

GitHub Actions runs the same steps on every push to `main` and on pull requests (`.github/workflows/ci.yml`).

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
│   │   └── [slug]/             # one project + Open Graph image
│   ├── resume/page.js          # résumé
│   ├── opengraph-image.jsx     # site Open Graph image
│   ├── sitemap.js, robots.js, not-found.js, icon.svg
├── components/
│   ├── projects/               # gallery, technology filter, previous/next links
│   └── ...                     # Navbar, Footer, Featured, ProductEditions, ...
├── data/
│   ├── cards.js                # card numerals
│   ├── projects.js             # every project, in plain words
│   └── site.js                 # profile, education, experience, résumé data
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

| Homepage | Project list | Phone |
| --- | --- | --- |
| ![Homepage with the card deck](docs/screenshots/01-home.jpg) | ![Project list with drifting previews and a filter](docs/screenshots/03-projects.jpg) | <img src="docs/screenshots/05-mobile.jpg" alt="Homepage on a phone" width="220"> |

## License

Code is released under the [MIT License](LICENSE). The fonts are licensed under the SIL Open Font License: [Instrument Sans](public/fonts/OFL-Instrument-Sans.txt) and [IM Fell Double Pica](public/fonts/OFL-IM-Fell-Double-Pica.txt), whose slimmed-down copies are renamed as that licence asks.
