# Coverly

A car insurance quote journey built as a portfolio demo: a landing page, a four-step quote form and a results page where you can sort, filter and compare quotes.

> **Coverly is fictional.** The brand, insurers, prices and policies are mock data. Nothing you enter leaves the browser: answers are kept in `sessionStorage` for the current tab only.

## What it shows

| Route | What's there |
| --- | --- |
| `/` | Statically rendered landing page with full metadata (canonical, Open Graph, Twitter), a build-time OG image, and a JSON-LD graph (`Organization`, `WebSite`, `WebPage`, `FAQPage`). No page-level client JavaScript. |
| `/quote` | Four steps (vehicle, main driver, cover, review), each validated by its own Zod schema through React Hook Form. Includes a progress indicator, answers kept across steps, refreshes and the back button, "Change" links on the review page, a mock registration lookup, and a "Use sample answers" shortcut. |
| `/results` | Six mock quotes. Sort by price or total excess and filter by cover level (both kept in the URL), then compare two or three side by side in a native `<dialog>` table. Includes an empty state and a "See sample results" shortcut. |

## Accessibility (target: WCAG 2.2 AA)

- **Errors:** each message is linked to its control with `aria-describedby` and prefixed "Error:" for screen readers. After a failed submit, focus moves to the first invalid control in DOM order, including date parts and radio groups.
- **Step changes** in the quote form move focus to the new step heading, announce "Step n of 4" in a polite live region, and update the page title.
- **Grouped questions:** fieldsets and legends for radio, checkbox and date groups. Dates use GOV.UK-style separate day/month/year inputs, and `autocomplete` tokens are set for names, date of birth and postcode (1.3.5).
- **Keyboard-complete:** every flow works with Tab, Space, Enter, the arrow keys and Esc. The comparison table's scrollable region is focusable so it can be scrolled from the keyboard.
- **Compare limit:** when three quotes are selected, the other compare checkboxes use `aria-disabled` rather than `disabled`. They stay in the tab order and read out a visible reason. A natively disabled control would be skipped by Tab, so the reason would never be heard.
- **Dialog:** the comparison opens in a native modal `<dialog>` (focus trap, Esc, inert background). Focus returns to the button that opened it however it closes.
- **Focus not obscured (2.4.11):** the sticky compare tray scrolls any newly focused control clear of itself and keeps `scroll-padding-bottom` equal to its height.
- **Visual design:** colour pairs are checked to AA contrast, there is one consistent focus ring, targets are at least 44px, and motion is reduced when the user prefers it.

## Performance

Every route is prerendered as static HTML. Measured on a production build as gzipped bytes on first load (HTML, JS and CSS):

| Route | Total |
| --- | --- |
| `/` | ~188 kB |
| `/quote` | ~237 kB |
| `/results` | ~225 kB |

About 174 kB of each is the Next.js and React runtime. There are no web fonts (system font stack) and no images except the generated OG image and icons.

## Tech

- Next.js 16 (App Router, Cache Components, Partial Prefetching), React 19, TypeScript (strict)
- Tailwind CSS v4
- React Hook Form 7 and Zod 4
- pnpm only (a `preinstall` guard blocks npm and yarn)

### Notes on Next.js 16

- **Browser-only boundaries.** `/quote` and `/results` read `sessionStorage`, so they render inside `use(browser())` Suspense boundaries. The server prerenders the page heading and a placeholder.
- **One source of truth for answers.** Next keeps recently visited routes mounted but hidden (React `<Activity>`). Answers are read through `useSyncExternalStore` over `sessionStorage` and saved on every change, so a hidden route never shows or writes stale answers.
- **Shallow URL updates.** Quote steps (`?step=driver`) and results sort/filter (`?sort=excess&cover=tpft`) use `history.pushState`/`replaceState`, which Next keeps in sync with `useSearchParams` without a server round trip.

## Getting started

Requires Node.js 24 and pnpm (the version is pinned in `package.json#packageManager`).

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` | ESLint (Next.js rules plus `jsx-a11y` strict) |
| `pnpm typecheck` | Generates route types, then runs `tsc --noEmit` |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Builds and serves production output on port 3100, then runs Playwright with axe (with `CI` set, it serves an existing build instead) |

GitHub Actions (`.github/workflows/ci.yml`) runs install, typecheck, lint, unit tests, build and the end-to-end tests on every push and pull request to `main`, using the pnpm and Node.js versions from `package.json`.

## Tests

Before the first end-to-end run, install Playwright's browser once with `pnpm exec playwright install chromium`.

**Unit tests (Vitest, `tests/unit`)** run against a fixed clock, so the date rules give the same results whenever they run:
- date parsing and its error messages
- every schema rule, including the cross-field checks (years licensed against age, no-claims years against years licensed)
- the quote store: reading malformed or stale data, step completion, and the in-memory fallback used when storage is blocked
- the pricing model: deterministic output, risk factors, extras, excess, monthly instalments that add up to the total shown, sorting and filtering

**End-to-end tests (Playwright, `tests/e2e`)** run on a Pixel 7 profile and a desktop Chrome profile:
- **Keyboard only:** a full quote using only Tab, Space, Enter, the arrow keys and typing.
- **Focus and announcements:** focus moves to the first error (including date and cross-field errors), step changes are announced, and focus returns to the opener when the comparison dialog closes.
- **Persistence:** answers survive Back, the browser back button and a refresh; you can't skip ahead; "Change" links return to the review page.
- **Results:** sort and filter state kept in the URL, the three-quote compare limit with its reason, the dialog keeping focus out of the page behind it, and the table scrolling sideways by keyboard.
- **WCAG 2.4.11:** focus is never covered by the compare tray at 390, 768, 834 and 1024 px.
- **Hidden routes:** pages that Next.js keeps mounted in the background never show stale answers.
- **axe:** WCAG 2.0–2.2 A/AA and best-practice rules on every route and state, including error states, filtered results, the blocked compare checkboxes, the open dialog and the 404 page.
- **Layout:** no horizontal scrolling from 320 to 1280 px.
- **Server output:** metadata, JSON-LD, robots.txt, the sitemap and security headers.

## Project structure

```
src/
  app/            routes, metadata files (OG image, icons, robots, sitemap)
  components/
    layout/       header, footer, demo banner
    ui/           accessible form primitives and the live-region announcer
    quote/        quote wizard, progress indicator, the four steps
    results/      results view, quote card, toolbar, compare tray and dialog
  lib/            schemas, quote store, mock pricing and insurers, SEO helpers
```

## Deploying to Vercel

1. Import the repository as a new Vercel project. The framework preset is detected as Next.js.
2. Under **Settings → Environment Variables**, add `ENABLE_EXPERIMENTAL_COREPACK` = `1`. Vercel then installs with the exact pnpm version in `packageManager`; without it, Vercel picks a pnpm version from the lockfile format.
3. Optionally set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) once the site has its final URL. If it's unset, Vercel builds use the project's production URL, and local builds use `http://localhost:3000`.

Responses carry baseline security headers (`nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`). There is no Content-Security-Policy on purpose: a strict CSP needs per-request nonces for Next's inline scripts, which would make every page dynamic and lose static prerendering.
