# AayushBuilds

**[Aayush Singh](https://github.com/aayush-as69)’s personal portfolio: what I’ve built, explained in plain words, and a printable résumé.**

[![Live site](https://img.shields.io/badge/live-aayushbuilds--delta.vercel.app-0e2f26)](https://aayushbuilds-delta.vercel.app/)
![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?logo=nodedotjs&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Live site:** <https://aayushbuilds-delta.vercel.app/>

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

AayushBuilds is a statically rendered Next.js site. The homepage opens with every project as a card on a 3D table that you can turn, followed by the six main ones, a short About and my email address. Each project has a page written for people who don’t code: what it is, the problem, how it works in four steps, a small example to try, how it was built, what I learned and where it is now. How it was built is the hardest part, the choice I made and how it turned out, with results that can be checked. The code itself is explained in each project’s own repository. A résumé page mirrors the downloadable single-page PDF and has a print layout.

All content is plain JavaScript data in `data/`, so updating the site means editing data files rather than components.

## Features

- **A 3D card table** on the homepage, with my name engraved round it. Turn it by dragging, swiping, picking a card or using the arrow buttons. It is drawn with a small hand-written WebGL2 renderer that shades everything with engraved lines, like the card artwork, and it loads after the page is ready. Until then, and wherever a browser can’t do 3D or JavaScript is off, there is a picture of the same table in exactly the same place, drawn ahead of time by the same renderer.
- **Laptops that come alive.** Every project sits on a brass laptop with my AS mark on its lid. The laptops open as you scroll to them, then take turns acting out what the project does: one short scene for each of the four steps on its page, drawn on a canvas that is laid onto the tilted screen. Opening a project carries its card or its laptop across to the new page where the browser supports it.
- **Something to try on every project page.** Each project comes down to one small decision, with made-up details: share 150 meals between two shelters, send eight orders at a budget that fits three, or find the words in a client’s message that nobody could build from. It all runs in the page (`components/try/`).
- **Behind the machinery**, at `/machinery`: the card table taken apart. Pull its pieces apart, turn it, or show the wires it is made of, and see how often it has been drawn. A small gear in the footer leads there. Without 3D there is a picture with the same numbers on it.
- **Sound** that is made in the browser with the Web Audio API, so there is nothing to download: typing, stamps, bells, a scooter, and a tick as the card table turns. It is off until someone presses a play button or a sound switch, at the top or beside the laptop that is playing. The switch is remembered, and once someone has turned the sound off, the play buttons leave it off.
- **A page for every project** in `data/projects.js`, statically generated at `/projects/[slug]`. A unit test keeps the writing short and free of technical terms.
- **Work page** at `/projects`: all twelve projects as laptops or as a short list, with filters for solo, team, AI, hackathon and live demo. Both choices are kept in the address (`/projects?show=ai&as=list`), so they can be shared. Beside the heading are drifting previews of the landing pages (they pause on hover, on focus and with a button).
- **Résumé** page with a PDF download and a print button, and the year as a line of brass below it. The PDF is made from the page, and its links open the live site. On phones the projects are cut down to one line each.
- **Live demos that wake up early.** Demos on Render’s free plan sleep when nobody uses them. A project’s page wakes its demo as soon as it opens, and points to the walkthrough for whoever is still waiting.
- **A page for wrong addresses** with a card to draw: it picks a project at random.
- **Seasonal editions.** The homepage table has ten looks for special days besides its own, from Republic Day to Christmas. In winter it becomes a mechanical snow globe you can shake, at New Year a clock that strikes midnight, and in the monsoon it stands in the rain. Use the star beside the sound switch to choose one, return to Classic or follow the calendar automatically. The menu says when each look turns on by itself, and shares the one that is showing together with the card in front (`/?edition=monsoon&project=annsetu`). A shared look lasts for that visit and changes nobody’s own choice.
- **Light and dark themes**: light by default, the toggle remembers the choice in `localStorage`, applied before first paint to avoid a flash.
- **SEO and link previews**: canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph/Twitter metadata and Person JSON-LD, all using the address the site is served at. Every page has its own preview picture.
- **Accessibility**: skip link, keyboard-reachable controls, a live region for the card table, reduced-motion support, and axe-core checks in the browser test suite.
- **Performance**: Server Components by default, self-hosted fonts via `next/font/local`, and pictures saved ahead of time at the sizes they are shown at, so the host never has to resize one.
- **Security headers** on every route: `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` (see `next.config.mjs`).

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) 15.5 (App Router) |
| UI | React 19, JavaScript/JSX only (TypeScript files are rejected by a unit test) |
| Styling | Global CSS design tokens in `app/globals.css`, CSS Modules for components |
| 3D | WebGL2 without a library, in `lib/clockwork/` |
| Animation and sound | Canvas 2D and Web Audio without a library, in `lib/screens/` and `lib/sound.js` |
| Fonts | Instrument Sans for text and a slimmed-down IM Fell Double Pica for card titles (both self-hosted, OFL) |
| Linting | ESLint 9 with `eslint-config-next` |
| Tests | Node’s built-in test runner (`node --test`), Playwright and axe-core for browser checks |
| Hosting | Vercel |

## Routes

| Route | Content |
| --- | --- |
| `/` | Introduction with the card table, six main projects, about and contact |
| `/projects` | Every project, with filters, a short list and drifting previews |
| `/projects/[slug]` | One project in plain words, with its links and previous/next navigation; unknown slugs return 404 |
| `/machinery` | The card table in pieces, and how it is drawn |
| `/resume` | Résumé with PDF download and print layout, and 2026 month by month |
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

The site needs no environment variables to run. To set one locally, copy the example:

```bash
cp .env.example .env.local
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | The Vercel project’s own address | Public address used for canonical links, the sitemap, `robots.txt`, link previews and the résumé |
| `CHROMIUM_EXECUTABLE_PATH` | No | — | Browser binary for the Playwright e2e tests and the PDF script (see `scripts/launch-browser.mjs`) |

## Editing content

| What | Where |
| --- | --- |
| Projects (description, steps, how it was built, results, what I learned, links, screenshots) | `data/projects.js` (`featured: true` puts one in the homepage grid; the card table has twelve places; `kinds` are what the filters on the Work page look for) |
| Profile, education, résumé data, the year month by month and the skills shown on the homepage | `data/site.js` |
| Seasonal dates, looks and artwork | `data/editions.js`, `data/looks.js`, `lib/clockwork/looks/`, `app/looks/` and `public/editions/` |
| What there is to try on each project’s page | `components/try/`, one file for each project |
| The page about the card table | `data/machinery.js`; its pieces and where they go are in `lib/clockwork/apart.js` |
| Homepage copy | `app/page.js` |
| Card artwork | `public/cards/<slug>.webp` (350×350), with JPEG copies for share images in `assets/cards/`; `back.svg` is the back of every card |
| Project screenshots | `public/projects/`; the script below makes the small copies and the ones on laptops from these |
| What each laptop’s screen acts out | `lib/screens/stories.js`: four scenes for each project, with their sounds |
| The mark on the laptops’ lids | `assets/mark.svg` |
| Résumé PDF | `public/Aayush-Singh-Resume.pdf`, with its pictures in `public/resume/` |

After changing a screenshot, a card, the mark or a project’s name, make the pictures that depend on it again:

```bash
node scripts/draw-pictures.mjs                 # everything, or name what changed: opening table christmas winter new-year republic-day eid holi monsoon independence-day engineers-day diwali machinery resume preview flowforge
```

After changing résumé content, rebuild and regenerate the single-page PDF:

```bash
npm run build
node scripts/generate-resume-pdf.mjs   # starts `next start` on port 3198 and writes public/Aayush-Singh-Resume.pdf
```

The script fails if the PDF is not exactly one page.

## Seasonal editions

Automatic uses Indian Standard Time, even for visitors abroad.

| Look | When Automatic shows it | What its button does |
| --- | --- | --- |
| Winter | December 27–30 and January 3–14 | Shake the globe |
| New Year | December 31 – January 2 | Strike midnight |
| Republic Day | January 26 | Turn the wheel |
| Eid | Once its date is confirmed, see below | Light the lanterns |
| Holi | The day of the festival, the day before and the day after | Throw colour |
| Monsoon | July 1–7 | Let it pour |
| Independence Day | August 15 | Fly the kites |
| Engineers’ Day | September 15 | Draw the plans |
| Diwali | The day of the festival, the day before and the day after | Light the lamps |
| Christmas | December 24–26 | – |
| Classic | Every other day | – |

Choosing an edition manually keeps it in this browser until you switch back to Automatic. Light and dark mode stay independent.

The Christmas Ruby Deck has red enamel on both sides of every card, with gold engravings on an evergreen table. The live table and its static pictures share the same faceted glass. Run `node scripts/draw-pictures.mjs christmas` to refresh just the Christmas pictures. Three layers of snow drift across the introduction and pause offscreen. Turn off **Animate snowfall** in Editions to keep the cards and stop the snow. The browser remembers that setting. Reduced motion keeps the ornaments still.

### New Year: midnight clockwork

Black enamel and champagne gold, with a big clock behind the cards that shows the time in India. The twelve cards are its hours. In the last twelve seconds of December 31 the table goes once around, each card lights up as it comes forward, and at midnight the whole table glows and throws sparks. Whoever turns the table themselves in the meantime keeps the card they chose, while the lights and midnight go on. “Strike midnight” plays the same thing faster on any day. The 2026 recap links to three projects.

### How a look is made

Every season but Christmas and winter is made of the same few files:

- `data/looks.js` has the words and the picture of its button, and the colour behind the laptops further down.
- `lib/clockwork/looks/<name>.js` has the colours and patterns of the table, as pieces of GLSL that `look()` in `lib/clockwork/shaders.js` puts together, and `live()` for everything that moves. The table is only drawn again while something on it changes. Whatever moves all the time is drawn on two flat canvases behind and in front of it (`lib/clockwork/air.js`).
- `app/looks/<name>.css` has the colours of the top of the page and whatever stands around the table.
- Browsers without 3D get see-through pictures of the table with the same movement around them (`lib/clockwork/flat.js`). One set does for every screen size. Draw them again after changing a card or the look: `node scripts/draw-pictures.mjs new-year`.
- `tests/unit/looks.test.mjs` checks that a look has all of this, that it comes to rest after its button was pressed, and that nothing in it moves for people who asked for less motion.

### Winter: the frozen clockwork

Every card is frozen until it comes to the front, where it thaws and its own picture comes to life. Snow gathers on the table, the cards and the buttons, and comes off when the table turns, when someone touches a button or when the globe is shaken. A pointer melts the frost under it and moves the snow around it.

- `lib/clockwork/winter/` draws it on the same engine as the other looks. The table is only drawn again when it has moved or its snow has grown. The sky, the falling snow, the cards' pictures and the glass are drawn on top for every frame, which costs little.
- `living.js` has what each card does, and `weather.js` all the snow. A test checks that every project has its own animation.
- Browsers without 3D get a picture of the globe with the same snow falling on it. After changing a card or the look, draw those pictures again with `node scripts/draw-pictures.mjs winter`.
- `public/editions/winter/frost.webp` holds four things the cards need side by side: frost, cracks, the broken plates of ice, and one tooth and one spoke of FlowForge’s gear.
- “Shake the globe” sets off a storm: `weather.js` throws up the snow that lies on the table, and `blizzard()` in `shaders.js` adds thousands of finer flakes in the glass.
- `app/winter.css` has the rest of the page. **Animate snowfall** in Editions stops the snow and everything that moves by itself. Reduced motion keeps it all still and hides the shake button.

The festival dates in `data/editions.js` cover 2026–2028. For later years add the dates for [Rangwali Holi](https://www.drikpanchang.com/festivals/holi/festivals-holi-rangwali.html?geoname-id=7279746) and [Lakshmi Puja](https://www.drikpanchang.com/festivals/lakshmipuja/festivals-lakshmipuja-timings.html?geoname-id=7279746) in Noida, then check the boundaries in `tests/unit/editions.test.mjs`.

Eid depends on the moon, so nothing here guesses its day. Add it to `announced.eid` in `data/editions.js` as `YYYY-MM-DD` once it has been confirmed. Until then the look can only be chosen by hand.

The looks for Republic Day and Independence Day have no flag, emblem, chakra or government building in them. The [Emblems and Names Act](https://indiacode.nic.in/bitstream/123456789/1896/5/A1950-12.pdf) doesn’t allow those for professional use, so the star, the kites and the buildings are invented.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Unit tests: project data, plain writing, card artwork and the table’s geometry (`tests/unit`) |
| `npm run test:e2e` | Browser tests against the production build (`tests/e2e`). They start in the Classic look whatever the date, or in another with `EDITION=winter` in front |

## Testing

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

- **Unit tests** check that the codebase is JavaScript-only, that every project has a unique page, card, screenshot, laptop and working links, that each one is explained in a few short sentences without technical terms, that every result links to its source, that the résumé PDF links to the live site, that a click on the 3D table finds the right card, that no piece of the table leaves the picture when it is taken apart, and that every moment of every laptop’s story can be drawn.
- **Browser tests** start `next start` on ports 3194 to 3199 (so run `npm run build` first) and check keyboard navigation and theme persistence, the card table with and without 3D graphics, the laptops and their sound, every project page with its example, the table in pieces, 404s, the gallery, résumé print and PDF download, preview pictures, layouts from 320 to 1440 px, reduced motion, pages without JavaScript, and axe-core WCAG 2.x A/AA scans in both themes.

GitHub Actions runs the same steps on every push to `main` and on pull requests (`.github/workflows/ci.yml`).

## Deployment

The site is hosted on Vercel at <https://aayushbuilds-delta.vercel.app/>. There is no `vercel.json`; Vercel’s default Next.js settings apply (`npm run build`), and pushes to `main` redeploy it. Canonical links and link previews follow the Vercel project’s address by themselves. After moving to another domain, change the fallback address in `data/site.js` and regenerate the résumé PDF, which has the address in it.

## Project structure

```text
aayushbuilds/
├── app/
│   ├── layout.js               # root layout, fonts, metadata, theme init
│   ├── page.js                 # homepage
│   ├── globals.css             # design tokens and global styles
│   ├── projects/
│   │   ├── page.js             # every project
│   │   └── [slug]/             # one project + Open Graph image
│   ├── machinery/page.js       # the card table in pieces
│   ├── resume/page.js          # résumé
│   ├── opengraph-image.jpg     # the homepage’s preview picture
│   ├── sitemap.js, robots.js, not-found.js, icon.svg
├── components/
│   ├── Collection.jsx          # the card table on the homepage: its picture, and the live 3D one
│   ├── Laptop.jsx              # a project’s laptop, with its screen and play button
│   ├── Machinery.jsx           # the table that comes apart, with its slider and buttons
│   ├── Timeline.jsx            # the year on the résumé page
│   ├── projects/               # gallery, filters and list, previous/next links
│   ├── try/                    # a small example to try for each project
│   └── ...                     # Navbar, Footer, WorkGrid, SocialImage, ...
├── lib/
│   ├── clockwork/              # the 3D table and laptops: maths, shapes, shaders, renderer and movement
│   ├── screens/                # the stories on the laptop screens, and whose turn it is to play
│   └── sound.js                # every sound on the site
├── data/
│   ├── cards.js                # card numerals
│   ├── machinery.js            # the pieces of the card table, and how it is drawn
│   ├── projects.js             # every project, in plain words
│   └── site.js                 # profile, education, résumé data, the year
├── assets/                     # card artwork and fonts for the preview pictures
├── public/                     # fonts, project screenshots, card artwork, résumé PDF
├── scripts/
│   ├── draw-pictures.mjs       # make the laptops, the card table, small screenshots and the homepage’s preview picture
│   ├── generate-resume-pdf.mjs # regenerate the résumé PDF
│   └── launch-browser.mjs      # Playwright browser launcher used by tests/scripts
├── tests/
│   ├── unit/                   # node --test
│   └── e2e/                    # Playwright + axe-core
├── docs/screenshots/           # README screenshots
├── next.config.mjs, eslint.config.mjs, jsconfig.json
└── .env.example
```

## Screenshots

| Homepage | Work | Phone |
| --- | --- | --- |
| ![Homepage with the card table](docs/screenshots/01-home.jpg) | ![Six laptops opening, and one of them acting out how BriefReady works](docs/screenshots/02-laptops.webp) | <img src="docs/screenshots/03-mobile.jpg" alt="Homepage on a phone" width="220"> |

## License

Code is released under the [MIT License](LICENSE). The fonts are licensed under the SIL Open Font License: [Instrument Sans](public/fonts/OFL-Instrument-Sans.txt) and [IM Fell Double Pica](public/fonts/OFL-IM-Fell-Double-Pica.txt), whose slimmed-down copies are renamed as that licence asks.
