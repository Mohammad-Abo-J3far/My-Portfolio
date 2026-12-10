# Mohammad Awad Al-Amouri — Portfolio

Personal portfolio and case-study site. Built with Next.js (App Router),
React and Tailwind CSS. Bilingual: English at `/`, Arabic at `/ar`.

**Live:** https://mohammad-al-amwry-portfolio.vercel.app

## Requirements

- Node 18 or newer
- Yarn

## Setup

```bash
yarn install
cp .env.example .env.local   # then fill in the EmailJS values
yarn dev
```

The site runs at http://localhost:3000.

## Environment variables

The contact form posts to `/api/send-email`, which relays through EmailJS.
All four values are **server-side only** — never prefix them with
`NEXT_PUBLIC_`, which would expose them to the browser.

| Variable | Source |
|---|---|
| `EMAILJS_SERVICE_ID` | https://dashboard.emailjs.com/admin |
| `EMAILJS_TEMPLATE_ID` | EmailJS template settings |
| `EMAILJS_PUBLIC_KEY` | EmailJS account → API keys |
| `EMAILJS_PRIVATE_KEY` | EmailJS account → API keys |

Without them the API route returns a 500 with "Email service is not
configured" — the rest of the site works normally.

## Scripts

| Command | Purpose |
|---|---|
| `yarn dev` | Development server |
| `yarn build` | Production build |
| `yarn start` | Serve a production build |
| `yarn lint` | Not usable: ESLint is not installed or configured in this repo (declined by the owner), so `next lint` would prompt to install it |
| `node scripts/verify-site.mjs` | Assert routes, metadata and assets against a running server |

## Project structure

```
app/layout.js          Root layout — a pass-through; does not own <html>
app/not-found.js       Framework 404 entry point — mounts components/DocumentShell directly
app/sitemap.js         Generated sitemap
app/robots.js          Generated robots.txt
app/[locale]/          Routes. Locale is "en" or "ar".
  layout.js            Locale guard + metadata; mounts components/DocumentShell
  page.js              Homepage
  portfolio/           Portfolio listing
  contact/             Contact page
app/api/send-email/    Contact form handler
components/
  DocumentShell/       Owns <html>, <head>, <body>, the no-flash theme script and providers
  Layout/              Shell: sidebar, footer, back-to-top
  sections/            Homepage sections
  Contact/             Shared contact block
  pages/               NotFound (client 404 chrome) and Portfolio content
  Shared/              Theme, language and sidebar toggles
  helper/              Route-progress bar wrapper
lib/site.js            Site constants and the single locale list + locale helpers
lib/dictionaries.js    getDictionary (cached) / loadDictionary (uncached; client code must use this one) / getClientDictionary, English fallback
lib/rate-limit.js      In-memory per-instance rate limiter for /api/send-email
hooks/                 useTheme and useDirection (follow <html> class / dir)
lib/i18n-context.js    Client-side t() provider and useTranslation()
lib/fonts.js           next/font/local setup (Inter, Cairo)
lib/font-files/        Vendored variable woff2 fonts and their SIL OFL licences
public/locales/        Translation JSON, one file per locale
public/og-image.png    Link-preview image (see "Regenerating the link-preview image")
docs/superpowers/      Design specs and implementation plans
middleware.js          Locale rewrite/redirect logic
scripts/               verify-site.mjs, generate-icons.mjs, og-image.html
```

## Localization

English is served unprefixed at `/`; Arabic at `/ar`. `middleware.js`
rewrites `/` to the `en` segment internally, so the URL never changes, and
308s `/en/*` back to `/*` so English is never reachable at two URLs.

`<html>`, `<head>` and `<body>` are not owned by `app/[locale]/layout.js`.
The real chain is `app/layout.js` (a pass-through, so Next still builds a
`/_not-found` route) → `app/[locale]/layout.js` (validates the locale param
and sets metadata) → `components/DocumentShell` (which actually renders `<html
lang dir>`, the no-flash theme script and the i18n/layout providers).
`app/not-found.js` sits above the `[locale]` segment and so cannot inherit
that layout — it mounts `components/DocumentShell` directly as a second entry
point, always with the default locale.

The locale list lives in one place, `lib/site.js` (`locales`, `defaultLocale`,
`rtlLocales`). Everything else derives from it through helpers there —
`localeBase`, `localizedPath`, `languageAlternates`, `resolveLocale`,
`swapLocale`, `isRtl`, `ogLocale` — so a locale literal such as `"ar"` appears
nowhere else in `app/`, `components/` or `middleware.js`. (`lib/dictionaries.js`
still names each locale once, because bundlers need static import paths.)

Server components read translations via `getDictionary(locale)` in
`lib/dictionaries.js`, which is wrapped in React's `cache()` so one request
merges the dictionary once. Treat the result as read-only. Client code (for example
`LocaleNotFound`) must use the uncached `loadDictionary` instead: React `cache()` throws
"Not implemented" in the client SSR path of a production build. Client components read a trimmed slice of that
dictionary through a context provider mounted in `lib/i18n-context.js`: the server
loads exactly one locale's strings via `getClientDictionary()` and passes
them down as a prop, and client code calls `useTranslation()` to get a
`t("Namespace.key")` lookup with the same dotted-path shape `react-i18next`
used (which this replaced, along with its dependency).

## Verification

With the dev server running:

```bash
node scripts/verify-site.mjs            # defaults to http://localhost:3000
node scripts/verify-site.mjs http://localhost:3100   # e.g. a production preview
```

The script prints one PASS/FAIL/SKIP line per check, grouped in these
sections, and exits non-zero on any failure:

- Routes and metadata — every route returns 200; one title, canonical and meta
  description per page; Arabic content in the server HTML at `/ar`
- Link-preview image — `og:image` / `twitter:image` point at the shared image
- Locale behaviour — Arabic only under `/ar`; `/en/*` and the legacy `/Contact_Us` redirect permanently
- Copy, Theme, Security headers, Assets
- 404 handling — unknown paths (including `/wp-login.php`, `/.env`, `/foo.bar`) return 404, never a 200 home page; the branded 404 renders the site shell
- Contact — the API route (only ever called with the honeypot field set, so
  it never sends an email)
- Sitemap and Route inventory — sitemap entries match the real routes
- hreflang and /ar link containment — alternates are reciprocal and `/ar`
  pages link only within `/ar`
- Structured data — JSON-LD parses and uses the locale's URLs

The branded-404 HTML checks are reported as SKIP on a dev server, which renders
the bare Next error document there (they run in full against a production
preview).

### Browser matrix

Rendering checks run as a Playwright matrix (routes x `en`/`ar` x light/dark x
desktop/390px): axe colour contrast and WCAG 2.1 AA, palette pins, drawer and
keyboard behaviour, scroll-spy, single `<main>` landmark, reduced motion,
self-hosted fonts and the localized 404. The matrix is a local Playwright MCP script, not part of the
repo, and must run with the MY-P2 tab
in the foreground, otherwise browser timers throttle and timing checks fail.
It sets `localStorage.theme`; set it back to `"dark"` afterwards.

### Regenerating the link-preview image

`public/og-image.png` (1200 x 630) is rendered from `scripts/og-image.html`:
open that file in a browser with a 1200 x 630 viewport and screenshot the page
over `public/og-image.png`. The page loads Inter from Google Fonts at render
time, so it needs network access once; the site itself loads no external fonts.
Then re-run `verify-site.mjs` (the link-preview checks read the file's pixel
size and compare it with the declared `og:image:width` / `height`).

### Fonts

Inter and Cairo are vendored as variable woff2 files in `lib/font-files/`
(SIL OFL 1.1; licence texts alongside) and loaded with `next/font/local` from
`lib/fonts.js`, so `yarn build` never has to reach Google. To update a font,
replace the woff2 file and keep the `unicode-range` declarations in
`lib/fonts.js` in sync.
