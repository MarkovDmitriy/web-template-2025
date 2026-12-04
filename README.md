# DevJobs

A job board for IT startups: search and filter jobs, read the details, like a job and apply.

**Preview:** https://dmytro-mar.github.io/web-2026/ (needs the local API, see [Using the preview](#using-the-preview))

Data: jobs, companies and applications, served by json-server from `api/db.json`. The JavaScript has no hard-coded data: every list, page and count comes from the API.

## Pages
| Page | File | Route |
|---|---|---|
| Home | `index.html` | none |
| Jobs: search, filters, sorting, pagination | `jobs.html` | `#/list?work=Remote&level=Middle&from=6` |
| Job details | `job.html` | `#/item/3` |
| Apply | `apply.html` | `#/item/3` (the job applied for) |
| Application sent | `sent.html` | `#/application/12` |

## Stack
- Vite, with plain ES modules and classes (no UI frameworks, no TypeScript)
- EJS partials for repeated static blocks, rendered at build time by vite-plugin-ejs; `<template>` elements for everything JS renders
- axios for HTTP and dayjs for dates, the only runtime libraries
- json-server 0.17 as the REST API
- schema.org `JobPosting` microdata on job cards and the job details page
- i18n: `data-i18n` keys and a dictionary in `src/i18n/en.json`, also used for every string JS renders
- SCSS with a 7-1 architecture and BEM naming (see [Styles](#styles))
- Roboto, self-hosted (latin subset, woff2)
- ESLint (flat config) and stylelint

## Quick start
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev:vite
```
- App: http://localhost:5173
- API: http://localhost:5174 (json-server, with a 300 ms delay so loading states are visible)

To move the job dates up to today (for "Posted 2 days ago" and "new this week"), run `npm run seed` before starting.

## Running json-server
| Command | What it does |
|---|---|
| `npm run api` | Starts json-server alone on port 5174 |
| `npm run dev:vite` | Starts Vite and json-server together |
| `npm run seed` | Regenerates `api/db.json` (42 jobs, 8 companies, no applications) with dates relative to today, and resets the runtime copy |
| `npm run api:reset` | Discards likes and applications: copies `api/db.json` over the runtime copy |

json-server serves `api/db.runtime.json`, a gitignored copy of `api/db.json`, so likes and applications never change the committed data. The copy is created on the first start and kept between restarts.

The same command without the npm scripts: `npx json-server --watch api/db.json --port 5174 --delay 300`. This writes into `api/db.json` itself.

### Using the preview
GitHub Pages hosts only the static site, so the preview calls the API on your own machine:

1. Clone the repo, run `npm install`, then `npm run api`.
2. Open the preview link. Chrome may ask to allow the site to access devices on your local network: allow it.

Without a running API, each page shows "Can't reach the API" with a Retry button.

## Scripts
| Script | What it does |
|---|---|
| `npm run dev:vite` | Starts Vite and json-server together |
| `npm run api` | Starts json-server alone |
| `npm run api:reset` | Resets the API data to `api/db.json` |
| `npm run seed` | Regenerates `api/db.json` with fresh dates |
| `npm run build:vite` | Lints, then builds to `dist/` |
| `npm run preview:vite` | Lints, then serves the production build (start the API separately) |
| `npm run lint` | Runs ESLint and stylelint |
| `npm run lint:js` | ESLint only |
| `npm run lint:styles` | stylelint over `src/**/*.scss` |

`VITE_API_URL` changes the API address at build time, e.g. `VITE_API_URL=https://api.example.com npm run build:vite`.

## Deployment
Every push to `main` builds the site and publishes `dist/` to GitHub Pages (`.github/workflows/deploy.yml`). The build sets `STATIC_HOSTING=true`, which switches the Apply form's no-JS fallback from POST to GET, because a static host answers a POST with 405. With JS, the form always POSTs to the API.

## Features
### Jobs list
- **Search** (`q`, full text), **work type** and **level** chips, **stack** chips, **salary from**, **hours per week** (normal: the job's average hours are in the range; strict: its whole range is), and **sort** by newest or salary. All filtering, sorting and paging happens in json-server queries.
- **State in the URL:** `#/list?q=react&work=Remote&from=12`. Links can be shared, and Back and Forward restore the filters. Default values are left out of the URL, and unknown values are dropped.
- **When filters apply:** checkboxes and the sort menu at once; search, salary and hours 400 ms after typing stops (one history entry per typing session); Enter or "Show jobs" at once.
- **Pagination by position:** the URL keeps where the page starts (`from=12`), the request uses `_start`/`_limit`, and the total comes from `X-Total-Count`. Long lists show `1 … 4 5 6 … 9`; a position past the end jumps to the last page.
- An inverted hours range ("from" above "to") marks both fields invalid and doesn't filter.
- Older requests are cancelled when a new one starts, so a slow answer can't replace a newer one.

### Home
Stats (open jobs, startups, new this week), the 4 latest jobs and the top 6 companies by open roles, loaded in parallel. Popular searches link straight to filtered lists.

### Job details
All the job's data, similar jobs at the same level, the sticky apply bar, and the page title and description updated for the job.

**Like (bonus):** an optimistic toggle.
- Every click updates the button and the count at once. The server is updated in the background, one request at a time, until it matches the last click.
- If a request fails, the button rolls back to the last confirmed state and an error is announced.
- Liked jobs are remembered in `localStorage` and synced across tabs.

### Apply
- The form uses native constraints: `required`, `pattern` (email, phone), `minlength`, `maxlength`, `type="email"` and `type="url"`.
- JS checks them on submit, marks invalid fields with `aria-invalid`, shows their messages and focuses the first one. Each message clears as soon as its field becomes valid.
- A valid form is POSTed to `/applications`, then the Sent page shows it from the API. If sending fails, an error is shown and nothing typed is lost.

### Loading, empty and error states
- **Lists** show skeleton cards while loading. Pages show a loading card.
- **Empty:** "No jobs match your filters", with a Reset link.
- **Not found:** an unknown job, application or route.
- **API errors** have a message for each case (can't reach, timeout, server error) and a Retry button. Focus moves to the new content after Retry and page changes.

### Cache
GET answers are cached for 60 s in `localStorage`, so going from the list to a job and back doesn't ask the server again. The cache is shared by all tabs. A like or an application clears that collection's entries in every tab, and the like count is always read fresh.

## JavaScript
| Module | Role |
|---|---|
| `api/http.js` | `HttpClient` on axios; turns failures into one `ApiError` with a code (`network`, `timeout`, `notFound`, `status`, `cancelled`) |
| `api/cache.js` | `RequestCache`: GET cache with a time to live |
| `services/ItemService.js` | One json-server collection: `list` (with the total), `get`, `count`, `create`, `update`; writes clear the cache |
| `services/JobService.js`, `CompanyService.js`, `ApplicationService.js` | Collection-specific queries, e.g. turning the Jobs page state into json-server params |
| `router/HashRouter.js` | Routes such as `#/item/:id` with query params, fallback and not-found; leaves in-page anchors (`#overview`) alone |
| `utils/queryState.js` | `QueryState`: page state to query string and back, from a typed schema |
| `views/ListView.js`, `FiltersView.js` | Jobs page: results and the filter form |
| `views/HomeView.js`, `DetailsView.js`, `ApplyView.js`, `FormView.js`, `SentView.js` | The other pages |
| `components/` | `JobCard`, `CompanyTile`, `CompanyLogo`, `Paginator`, `StatusView`, `LikeButton`, template helpers |
| `i18n/I18n.js` | `t(key, params)` with plurals (`Intl.PluralRules`), `apply()` for `data-i18n` attributes |
| `utils/format.js`, `utils/likes.js` | Salary, hours and date formatting; the liked-jobs store |
| `pages/*.js` | One entry per page: wires a view to its router |

All rendering is hand-written DOM: templates are cloned and filled with `textContent`; API data never goes through `innerHTML`.

### How the lab requirements map to the code
| Requirement | Where |
|---|---|
| Data from json-server through axios, `api/http.js` | `HttpClient`, services |
| `ItemService`, `ListView`, `Paginator` classes | `services/ItemService.js`, `views/ListView.js`, `components/Paginator.js` |
| Filter, search, sorting; state in the URL | `FiltersView`, `JobService.toParams`, `QueryState` |
| Pagination | `Paginator`, `_start`/`_limit` + `X-Total-Count` |
| Form with validation, POST to json-server | `FormView` |
| Request cache, loading and error states | `RequestCache`, `StatusView` |
| Hash router: `#/list`, `#/item/1` | `HashRouter` on every page |
| Optimistic like with rollback | `LikeButton` |

## Structure
```
api/
  seed.js        generates db.json
  db.json        seed data (committed)
  runtime.js     makes db.runtime.json, the copy json-server writes (gitignored)
  API_MAP.md     endpoints and the queries the pages use
src/             Vite root: every src/*.html is a page of the multi-page build
  *.html         pages: index, jobs, job, apply, sent
  partials/      EJS partials: head, footer, and <template>s for job cards, company tiles, status cards
  i18n/          en.json: UI text dictionary
  assets/img/    images (webp + jpg)
  assets/fonts/  Roboto woff2 files and their licence (OFL)
  styles/        SCSS 7-1: abstracts, base, components, layout, pages, themes, vendors, main.scss
  js/            api, services, router, views, components, i18n, utils, pages, main.js
vite.config.js
eslint.config.js
stylelint.config.js
```

## API
See [api/API_MAP.md](./api/API_MAP.md) for the endpoints, fields and queries.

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
- **Form errors:** they appear after the user edits a field (`:user-invalid`) or after a submit attempt (`aria-invalid`, set by JS). Errors and status messages are announced through live regions and `role="alert"`.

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
| 4 | JS with json-server: lists, filters, search, sorting, pagination, forms, cache, hash router, optimistic like | done |
