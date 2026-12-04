# DevJobs

A job board for IT startups.

**Preview:** https://dmytro-mar.github.io/web-2026/

Data: jobs, companies and applications, served locally by json-server.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Jobs (search, filters, pagination) | `jobs.html` |
| Job details | `job.html` |
| Apply | `apply.html` |
| Application sent | `sent.html` |

## Stack
- Vite, with plain ES modules and classes (no UI frameworks, no TypeScript)
- EJS partials for repeated static blocks, rendered at build time by vite-plugin-ejs
- schema.org `JobPosting` microdata on job cards and the job details page
- i18n-ready markup: `data-i18n` keys with a dictionary in `src/i18n/en.json`
- SCSS with a 7-1 architecture and BEM naming (see [Styles](#styles))
- Roboto, self-hosted (latin subset, woff2)
- axios and dayjs
- json-server 0.17 as the mock REST API
- ESLint (flat config) and stylelint

## Quick start
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev:vite
```
- App: http://localhost:5173
- API: http://localhost:5174

## Scripts
| Script | What it does |
|---|---|
| `npm run dev:vite` | Starts Vite and json-server together |
| `npm run build:vite` | Lints, then builds to `dist/` |
| `npm run preview:vite` | Lints, then serves the production build |
| `npm run lint` | Runs ESLint and stylelint |
| `npm run lint:js` | ESLint only |
| `npm run lint:styles` | stylelint over `src/**/*.scss` |

## Deployment
Every push to `main` builds the site and publishes `dist/` to GitHub Pages (`.github/workflows/deploy.yml`).

## API
json-server reads `api/db.json`, and `api/routes.json` maps short routes onto its collections. Endpoints for this project:

| Endpoint | Collection |
|---|---|
| `GET /topic9/jobs`, `GET /topic9/jobs/:id` | `t9_jobs` |
| `GET /topic9/companies` | `t9_companies` |
| `GET, POST /topic9/applications` | `t9_applications` |
| `GET /topic9/jobs/:id/applications` | applications for one job |

Query parameters: `_page`, `_limit`, `_sort`, `_order`, `q`, and field filters such as `?level=Junior`. See [api/API_MAP.md](./api/API_MAP.md) for the full list.

## Structure
```
api/            db.json, routes.json (mock API)
src/           Vite root: every src/*.html is a page of the multi-page build
  *.html        pages: index, jobs, job, apply, sent
  partials/     EJS partials: head, footer, job-card, company-logo, company-tile
  data/         sample content for the static pages (used by EJS at build time)
  i18n/         en.json: UI text dictionary for data-i18n keys
  assets/img/   images (webp + jpg)
  assets/fonts/ Roboto woff2 files and their licence (OFL)
  styles/       SCSS 7-1: abstracts, base, components, layout, pages, themes, vendors, main.scss
  js/
    api/        http client and endpoints
    core/       store and utilities
    main.js     entry point
vite.config.js
eslint.config.js
```

## Styles
SCSS lives in `src/styles/` and follows the 7-1 pattern. `main.scss` only loads the folders, in cascade order:

| Folder | Contents |
|---|---|
| `abstracts/` | Tokens, functions and mixins. Outputs no CSS. |
| `vendors/` | Third-party styles (none yet) |
| `themes/` | `_default.scss`: publishes the colour roles as `--color-*` custom properties |
| `base/` | Font faces, reset, typography, utilities, animations, print rules |
| `layout/` | Page shell, header, nav, footer, skip link, filters, "More filters" panel, sticky apply bar |
| `components/` | Reusable BEM blocks: button, tag, chip, checkbox, input, field, search bar, company logo, job card, job list, pagination, breadcrumbs and others |
| `pages/` | Page-specific sections: home, jobs, job details, apply, application sent |

Every folder has an `_index.scss` that forwards its partials.

### Tokens (`abstracts/_variables.scss`, `_colors.scss`)
- **Colours:** the Figma palette is kept as raw values in `$palette`. Components never use it directly; they use semantic roles (`text`, `text-muted`, `surface`, `accent`, `border`, `danger`, …) through `color("role")`, which returns `var(--color-role)` and stops the build on an unknown role.
- **Spacing:** a 4px scale. `space(4)` is 16px, in rem. Steps of 0.25 are allowed for the design's odd values; anything else is a build error.
- **Type:** font sizes 12–32px, weights 400/500/700 and two line heights, used through `text-style($size, $weight, $line-height)`.
- **Also:** radii, shadows, durations and easing, z-index layers, logo sizes, button sizes, focus ring sizes.
- All lookups go through `token()`, which fails the build with a list of valid keys when a key is mistyped.

### Breakpoints and layout
- **Mobile first:** base styles target 360–390px; `media-up(md)` (768px) and `media-up(lg)` (1280px) add `min-width` queries only.
- **Page margins** are 16 / 32 / 80px, with content capped at 1120px. `container()` applies them; `container($bleed: true)` gives full-width bars (header, footer, apply bar) whose content still lines up with the page.
- **`each-breakpoint($map)`** writes one value per breakpoint and skips a breakpoint whose value hasn't changed.
- **Grid (bonus):** `row($gutters)` and `col($spans)` build a 12-column flex grid with gutters per breakpoint, e.g. `col((base: 12, md: 6, lg: 4))`. It's used for the job grid and the company tiles.
- **`stack()` / `cluster()`** are the common flex patterns: a vertical column and a wrapping row, each with a gap.
- **Job card:** switches between its narrow and wide layout with a container query (`query-up`) on the list item, so the same card fits a full-width list and a 3-column grid without a modifier.

### Naming
- BEM: `block`, `block__element`, `block--modifier`. stylelint enforces the pattern, at most 2 compound selectors and no IDs.
- State classes: `is-*`. Utility classes: `mt-*`, `mb-*`, `p-*`, `anim-*`.
- `.hidden` is visually hidden but still read by screen readers (the 1px clip pattern), not `display: none`.

### Utilities, animations, print
- **Spacing utilities:** `mt-*`, `mb-*` and `p-*` for every step of the spacing scale.
- **Visibility utilities:** `is-hidden`, `is-hidden-md-up`, `is-hidden-lg-up`, `is-print-only`.
- **Animations:** `anim-fade-in`, `anim-fade-out`, `anim-slide-up`, `anim-slide-down`, `anim-appear`. `anim-stagger` delays each child by 40ms. They animate only `opacity` and `transform`.
- **Print:** A4 with 12mm margins. Navigation, filters, buttons, pagination and the footer are hidden; external links print their URL. The job details page fits on one page.

### Accessibility
- **Focus:** every focusable element shows a `:focus-visible` outline. Inputs and the search bar show a ring, and chips and job cards draw theirs through `:has()`.
- **Reduced motion:** `prefers-reduced-motion: reduce` turns off animations, transitions, their delays and smooth scrolling.
- **Form errors:** they appear after interaction, through `:user-invalid`.

### Linting rules for styles
- No hex or named colours in `components/` and `layout/`, and no `px` for margin, padding, gap or offsets there. Values come from `abstracts/`.
- `!important` is allowed only in `base/`: utilities, `[hidden]`, reduced motion and print.

### Deviations from the design
| What | Design | Here | Why |
|---|---|---|---|
| Accent colour for text and filled buttons | `#6DA34D`, 2.88:1 on the page background | 30% darker, `#4C7236`, 5.34:1 | WCAG 2.1 AA needs 4.5:1 for text. The original green is kept for decoration: list bullets, the success icon and the glow around a focused input. |
| Input border | `#8EA59C`, 2.62:1 | 10% darker, `#80958C`, 3.18:1 | WCAG 2.1 AA needs 3:1 for control borders |
| Medium buttons | 29px tall, 14px text | 37px tall, 16px text | Easier to tap |
| Button hover | Darker fill | None | The pointer cursor is enough; fewer states to maintain |
| Header nav buttons on mobile | 80px wide | 64px (80px from 768) | The logo and both links fit at 320px |
| Filter labels on mobile | Left of the chips | Above the chips (left from 768) | Chips wrap less on narrow screens |

## Labs
| Lab | Topic | Status |
|---|---|---|
| 1 | Figma design: design system and 4 pages at 390 / 768 / 1280 | done |
| 2 | Semantic HTML for the pages, navigation, responsive images, EJS partials, schema.org, i18n keys | done |
| 3 | SCSS 7-1, responsive layout for 3 breakpoints | done |
| 4 | JS with json-server: lists, filters, search, sorting, pagination, forms | planned |
