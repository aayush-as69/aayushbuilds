# AayushBuilds

[Aayush Singh’s personal portfolio](https://aayushbuilds.vercel.app/) brings together selected software and applied AI projects, engineering case studies, and a printable résumé.

## Run locally

Use Node.js 20 or later and npm.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Set `NEXT_PUBLIC_SITE_URL` in `.env.local` to override the default host for canonical links and the sitemap.

## Routes and content

| Route | Content |
| --- | --- |
| `/` | Introduction, three selected projects, about, tools, and contact |
| `/projects` | Case-study archive and related repositories |
| `/projects/[slug]` | Statically generated case study, project links, and previous/next navigation |
| `/resume` | Downloadable PDF, print layout, experience, and selected milestones |

Project copy and URLs live in `data/projects.js`. The homepage’s shortlist lives in `app/page.js`, and profile and résumé content live in `data/site.js`. Project screenshots are in `public/projects/`.

## Design and implementation

The site uses Next.js App Router, React, and JavaScript/JSX. The editorial layout shares paper, ink, muted, and sage color tokens, fluid type, and responsive spacing in `app/globals.css`. Instrument Sans is self-hosted, with system monospace for project metadata. Light is the initial theme and the theme button remembers the visitor’s selection. Pages render as Server Components by default. The theme and print controls are small Client Components.

## Verify

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite runs against the production build. It checks project routes, keyboard navigation, theme persistence, reduced motion, résumé download and print controls, six viewport widths, and axe-core checks in both themes.

Regenerate the single-page PDF after résumé content changes with `node scripts/generate-resume-pdf.mjs` after building the site.

## Screenshots

| Homepage | Project archive | Case study | Mobile homepage | Dark theme |
| --- | --- | --- | --- | --- |
| [Desktop](docs/screenshots/01-home.jpg) | [Desktop](docs/screenshots/02-projects.jpg) | [Desktop](docs/screenshots/03-case-study.jpg) | [Mobile](docs/screenshots/04-mobile.jpg) | [Desktop](docs/screenshots/05-dark.jpg) |

## License

[MIT](LICENSE)
