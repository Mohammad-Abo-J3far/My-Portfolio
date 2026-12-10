#!/usr/bin/env node
// Asserts the running site against the requirements in
// docs/superpowers/specs/2026-08-11-portfolio-completion-design.md (§6) and
// docs/superpowers/specs/2026-11-17-phase-2-foundation-and-polish-design.md.
// Usage: node scripts/verify-site.mjs [baseUrl]

import { readFileSync } from 'node:fs';

const BASE = process.argv[2] ?? process.env.VERIFY_BASE_URL ?? 'http://localhost:3000';

const randomTestIp = () =>
  `198.18.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;

let pass = 0;
let skipped = 0;
let fail = 0;
const failures = [];

function check(name, ok, detail = '') {
  if (ok) {
    pass += 1;
    console.log(`  PASS  ${name}`);
  } else {
    fail += 1;
    failures.push(name);
    console.log(`  FAIL  ${name}${detail ? `\n          ${detail}` : ''}`);
  }
}

// A SKIP is reported in its own summary count and never counts as a failure.
function skip(name, reason) {
  skipped += 1;
  console.log(`  SKIP  ${name} (${reason})`);
}

// `next dev` answers an unknown path with Next's bare error document
// (<html id="__next_error__">: no app CSS, no server-rendered shell) and paints
// the 404 on the client only. A production build server-renders the full shell,
// so assertions about a 404's server HTML are only meaningful there.
const DEV_ERROR_DOC = 'id="__next_error__"';
const DEV_ERROR_DOC_REASON =
  'dev server renders the bare Next error document; verified on production build';

function check404Html(page, name, ok, detail = '') {
  if (page.body.includes(DEV_ERROR_DOC)) skip(name, DEV_ERROR_DOC_REASON);
  else check(name, ok, detail);
}

async function fetchPage(path) {
  const res = await fetch(BASE + path, { redirect: 'manual' });
  const body = res.status >= 300 && res.status < 400 ? '' : await res.text();
  return { status: res.status, location: res.headers.get('location'), body, headers: res.headers };
}

const countOf = (html, re) => (html.match(re) ?? []).length;
const TITLE = /<title[^>]*>[\s\S]*?<\/title>/g;
const CANONICAL = /<link[^>]+rel="canonical"[^>]*>/g;
const DESC = /<meta[^>]+name="description"[^>]*>/g;
// Search-result display budgets (characters) for the short SEO metadata of /portfolio and the case
// studies (final review 2026-11-19); results pages cut titles at ~60 and descriptions at ~155.
const SEO_TITLE_MAX = 60;
const SEO_DESC_MAX = 155;
const H1 = /<h1[\s>]/g;
const HTML_TAG = /<html[\s>]/g;
const ARABIC = /[؀-ۿ]/;

// The Arabic 404 heading, read from the locale file so the check cannot drift from the copy.
const AR_NOT_FOUND_TITLE = JSON.parse(
  readFileSync(new URL('../public/locales/ar/common.json', import.meta.url), 'utf8'),
).NotFound.title;

// The 404's own content (the NotFound <section> inside #main-content), so
// sidebar/footer links cannot satisfy an assertion about the 404 body.
const notFoundContent = (html) => html.match(/id="main-content"[\s\S]*?<\/section>/)?.[0] ?? '';
// href of the first <a> carrying hreflang: the language toggle (the only component rendering hrefLang; <link rel="alternate"> tags are not anchors).
const toggleHref = (html) =>
  html.match(/<a\b(?=[^>]*\bhreflang=)[^>]*\bhref="([^"]*)"/i)?.[1] ?? null;

function htmlAttrs(body) {
  const m = body.match(/<html\b([^>]*)>/);
  const attrs = m ? m[1] : '';
  const lang = attrs.match(/\blang="([^"]*)"/)?.[1] ?? null;
  const dir = attrs.match(/\bdir="([^"]*)"/)?.[1] ?? null;
  return { lang, dir };
}

function canonicalHrefs(html) {
  return [...html.matchAll(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
}

// Routes that must exist, with the canonical each must declare.
const PAGES = [
  { path: '/', canonical: '/' },
  { path: '/portfolio', canonical: '/portfolio' },
  { path: '/contact', canonical: '/contact' },
  { path: '/ar', canonical: '/ar' },
  { path: '/ar/portfolio', canonical: '/ar/portfolio' },
  { path: '/ar/contact', canonical: '/ar/contact' },
  // Case-study pages (app/[locale]/portfolio/[slug]); slugs are CASE_STUDY_SLUGS in lib/site.js.
  { path: '/portfolio/base-map', canonical: '/portfolio/base-map' },
  { path: '/portfolio/base-table', canonical: '/portfolio/base-table' },
  { path: '/portfolio/graphic-builder', canonical: '/portfolio/graphic-builder' },
  { path: '/ar/portfolio/base-map', canonical: '/ar/portfolio/base-map' },
  { path: '/ar/portfolio/base-table', canonical: '/ar/portfolio/base-table' },
  { path: '/ar/portfolio/graphic-builder', canonical: '/ar/portfolio/graphic-builder' },
];

// Deliberately a literal copy of CASE_STUDY_SLUGS (lib/site.js), in card order: the case-study
// checks below fail if the source drops, renames or reorders a slug.
const CASE_STUDY_SLUGS = ['base-map', 'base-table', 'graphic-builder'];

// Paths that must 404. The list is deliberately dot-heavy and api-prefixed: those
// shapes once bypassed the middleware matcher, reached the router unprefixed and
// were absorbed by the [locale] dynamic segment, serving the English home page
// with a 200 -- a soft-404, which Google treats as a thin duplicate.
const UNKNOWN_PATHS = [
  '/this-page-does-not-exist',
  '/wp-login.php',
  '/.env',
  '/api',
  '/apidocs',
  '/anything.html',
  '/foo.bar',
  '/random.xml',
  '/ar.php',
];

const ASSETS = [
  '/favicon.ico',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/manifest.json',
  '/robots.txt',
  '/sitemap.xml',
];

async function main() {
  console.log(`\nVerifying ${BASE}\n`);

  console.log('Routes and metadata');
  for (const { path, canonical } of PAGES) {
    const { status, body } = await fetchPage(path);
    check(`${path} returns 200`, status === 200, `got ${status}`);
    if (status !== 200) continue;

    check(`${path} has exactly one <title>`, countOf(body, TITLE) === 1,
      `found ${countOf(body, TITLE)}`);
    check(`${path} has exactly one canonical`, countOf(body, CANONICAL) === 1,
      `found ${countOf(body, CANONICAL)}`);
    check(`${path} has exactly one meta description`, countOf(body, DESC) === 1,
      `found ${countOf(body, DESC)}`);
    check(`${path} has exactly one <h1>`, countOf(body, H1) === 1,
      `found ${countOf(body, H1)}`);
    check(`${path} has exactly one <html>`, countOf(body, HTML_TAG) === 1,
      `found ${countOf(body, HTML_TAG)}`);

    const hrefs = canonicalHrefs(body);
    check(`${path} canonical points at ${canonical}`,
      hrefs.length === 1 && new URL(hrefs[0]).pathname === canonical,
      `got ${hrefs.length === 1 ? hrefs[0] : JSON.stringify(hrefs)}`);

    // The single most load-bearing output of the whole bilingual branch: a
    // regression to lang="en" or dir="ltr" on /ar would be a real SEO defect
    // and Arabic-character checks alone would not catch it.
    const isArRoute = path === '/ar' || path.startsWith('/ar/');
    const expectedLang = isArRoute ? 'ar' : 'en';
    const expectedDir = isArRoute ? 'rtl' : 'ltr';
    const { lang, dir } = htmlAttrs(body);
    check(`${path} <html> declares lang="${expectedLang}"`, lang === expectedLang,
      `got lang="${lang}"`);
    check(`${path} <html> declares dir="${expectedDir}"`, dir === expectedDir,
      `got dir="${dir}"`);
  }

  // S-01: the link-preview image must be a real 1200x630 PNG whose actual
  // pixel size matches what og:image:width/height declare.
  console.log('\nLink-preview image');
  const metaContent = (html, attr, key) =>
    html.match(new RegExp(`<meta[^>]+${attr}="${key}"[^>]+content="([^"]*)"`))?.[1] ?? null;
  for (const path of ['/', '/ar', '/portfolio', '/contact']) {
    const { body } = await fetchPage(path);
    const og = metaContent(body, 'property', 'og:image');
    const tw = metaContent(body, 'name', 'twitter:image');
    const declW = Number(metaContent(body, 'property', 'og:image:width'));
    const declH = Number(metaContent(body, 'property', 'og:image:height'));
    check(`${path} og:image ends /og-image.png`, !!og && og.endsWith('/og-image.png'), `got ${og}`);
    check(`${path} twitter:image equals og:image`, !!og && tw === og, `og=${og} twitter=${tw}`);
    let status = 0;
    let type = null;
    let w = null;
    let h = null;
    if (og) {
      // og:image is absolute (production host); fetch the path from the server under test.
      const res = await fetch(BASE + new URL(og).pathname);
      status = res.status;
      type = res.headers.get('content-type');
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length >= 24 && buf.subarray(1, 4).toString('latin1') === 'PNG') {
        w = buf.readUInt32BE(16);
        h = buf.readUInt32BE(20);
      }
    }
    check(`${path} og:image serves 200 image/png`, status === 200 && type === 'image/png',
      `got ${status} ${type}`);
    check(`${path} og:image PNG size equals declared ${declW}x${declH}`,
      w === declW && h === declH && declW === 1200 && declH === 630,
      `png ${w}x${h}, declared ${declW}x${declH}`);
  }

  console.log('\nLocale behaviour');
  const ar = await fetchPage('/ar');
  check('/ar contains Arabic text in server HTML',
    ar.status === 200 && ARABIC.test(ar.body));

  const en = await fetchPage('/');
  // The Person JSON-LD carries the Arabic name as alternateName on every page, and the RSC
  // payload echoes it. Only those two places are excluded (JSON-LD blocks, and the
  // alternateName field inside the payload): a visible Arabic name on / must still fail.
  const withoutLd = en.body
    .replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(/\\?"alternateName\\?":\\?"محمد العموري\\?"/g, '');
  check('/ contains no Arabic text in server HTML',
    en.status === 200 && !ARABIC.test(withoutLd));

  // The single <h1> is the hero name (ID-1) in each language.
  const h1Text = (html) => (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]*>/g, '').trim();
  const heroName = (l) => JSON.parse(readFileSync(`public/locales/${l}/common.json`, 'utf8')).Hero.name.text;
  check('/ <h1> text equals the EN Hero.name', h1Text(en.body) === heroName('en'),
    `got ${JSON.stringify(h1Text(en.body))}`);
  check('/ar <h1> text equals the AR Hero.name', h1Text(ar.body) === heroName('ar'),
    `got ${JSON.stringify(h1Text(ar.body))}`);

  // Next emits 308 for permanent redirects; Google treats 301 and 308 alike.
  const isPermanentRedirect = (r, target) =>
    (r.status === 301 || r.status === 308) &&
    r.location && new URL(r.location, BASE).pathname === target;

  for (const p of ['/en', '/en/portfolio']) {
    const r = await fetchPage(p);
    const target = p.slice(3) || '/';
    check(`${p} permanently redirects to ${target}`, isPermanentRedirect(r, target),
      `got ${r.status} -> ${r.location}`);
  }

  const legacy = await fetchPage('/Contact_Us');
  check('/Contact_Us permanently redirects to /contact',
    isPermanentRedirect(legacy, '/contact'),
    `got ${legacy.status} -> ${legacy.location}`);

  console.log('\nCopy');
  const copyHome = await fetchPage('/');
  check('CTA reads "Let’s connect" (capital L, typographic apostrophe)',
    />Let’s connect</.test(copyHome.body), 'CTA text not found');

  console.log('\nTheme');
  // The inline no-flash script is what applies a stored light preference before hydration.
  // Match the quotes as served: React may HTML-escape them to &#x27; inside the string.
  check('no-flash script uses light-theme',
    /classList\.add\((?:'|&#x27;|&quot;|")light-theme(?:'|&#x27;|&quot;|")\)/.test(copyHome.body) &&
      !copyHome.body.includes('dark-mode'),
    'inline theme script does not add light-theme (or dark-mode still present)');

  console.log('\nSecurity headers');
  const home = await fetchPage('/');
  const expectedHeaders = {
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
  };
  for (const [name, value] of Object.entries(expectedHeaders)) {
    check(`/ sends ${name}: ${value}`, home.headers.get(name) === value,
      `got ${home.headers.get(name)}`);
  }
  check('/ sends Permissions-Policy', !!home.headers.get('permissions-policy'),
    `got ${home.headers.get('permissions-policy')}`);
  const hsts = home.headers.get('strict-transport-security') ?? '';
  // Deliberately dropped `preload`: the site runs on a *.vercel.app host, where
  // preload is inert, and committing to it is a decision for a custom domain.
  check('/ sends Strict-Transport-Security without preload',
    /max-age=\d+/.test(hsts) && !hsts.includes('preload'),
    `got ${hsts}`);

  console.log('\nAssets');
  for (const a of ASSETS) {
    const { status } = await fetchPage(a);
    check(`${a} returns 200`, status === 200, `got ${status}`);
  }

  console.log('\n404 handling');
  const missing = await fetchPage(UNKNOWN_PATHS[0]);
  check('unknown path returns 404', missing.status === 404, `got ${missing.status}`);
  // The sidebar aside carries this class; its presence means the site shell rendered.
  // Only asserted for the first path: the others bypass the middleware rewrite and
  // are rejected by the [locale] guard, for which Next serves its own bare shell.
  // A correct 404 status on /wp-login.php beats a branded 200 home page.
  check404Html(missing, '404 page is branded (renders the site shell)',
    missing.body.includes('sidebar-dark-scope'));
  check404Html(missing, '404 page offers a way back', missing.body.includes('href="/"'));
  // The shell's class names alone do not prove it is styled: Next 13.5 once
  // served the production 404 with no stylesheet at all.
  check404Html(missing, '404 page loads the site stylesheet',
    /<link rel="stylesheet"[^>]*href="\/_next\/static\/css\//.test(missing.body));
  // On a 404 the toggle leads to the other locale's home: the other locale's
  // version of an unknown path is itself a 404 (which Next would also prefetch).
  check404Html(missing, '404 language toggle points at /ar',
    toggleHref(missing.body) === '/ar', `got ${toggleHref(missing.body)}`);

  // B-07: an /ar/* 404 speaks Arabic and keeps the visitor inside /ar.
  const arMissing = await fetchPage('/ar/doesnotexist');
  check('/ar/doesnotexist returns 404', arMissing.status === 404, `got ${arMissing.status}`);
  const arContent = notFoundContent(arMissing.body);
  check404Html(arMissing, '/ar/doesnotexist 404 copy is Arabic',
    arContent.includes(`>${AR_NOT_FOUND_TITLE}</h1>`),
    `h1: ${arContent.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1] ?? '(none)'}`);
  check404Html(arMissing, '/ar/doesnotexist back link points at /ar',
    arContent.includes('href="/ar"') && arContent.includes('href="/ar/portfolio"'),
    `links: ${[...arContent.matchAll(/href="([^"]*)"/g)].map((m) => m[1]).join(', ') || '(none)'}`);
  check404Html(arMissing, '/ar/doesnotexist language toggle points at /',
    toggleHref(arMissing.body) === '/', `got ${toggleHref(arMissing.body)}`);
  // 2026-11-23 (live defect): Vercel served one cached English 404 for /ar/* and the client re-rendered it in
  // Arabic (hydration errors, English tab title). The server HTML itself must be Arabic: <html lang="ar"
  // dir="rtl"> and the Arabic title, for an unknown path and for an unknown case-study slug alike.
  for (const p of ['/ar/doesnotexist', '/ar/portfolio/no-such-study']) {
    const page = p === '/ar/doesnotexist' ? arMissing : await fetchPage(p);
    if (p !== '/ar/doesnotexist') check(`${p} returns 404`, page.status === 404, `got ${page.status}`);
    const htmlTag = page.body.match(/<html\b[^>]*>/)?.[0] ?? '';
    const title = page.body.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
    check404Html(page, `${p} server HTML is Arabic (<html lang="ar" dir="rtl">)`,
      /\blang="ar"/.test(htmlTag) && /\bdir="rtl"/.test(htmlTag), `got ${htmlTag.slice(0, 80)}`);
    check404Html(page, `${p} <title> is the Arabic 404 title`,
      title.startsWith(AR_NOT_FOUND_TITLE) && ARABIC.test(title), `got ${JSON.stringify(title)}`);
  }

  for (const p of UNKNOWN_PATHS.slice(1)) {
    const { status } = await fetchPage(p);
    check(`${p} returns 404`, status === 404, `got ${status}`);
  }

  // An unknown case-study slug is a real 404 (generateStaticParams + dynamicParams = false), not a
  // 200 page rendered for any slug. The noindex robots meta is asserted on the production build only:
  // the dev server answers with its bare error document (which carries its own noindex).
  for (const p of ['/portfolio/nope', '/ar/portfolio/nope']) {
    const page = await fetchPage(p);
    check(`${p} (unknown case-study slug) returns 404`, page.status === 404, `got ${page.status}`);
    const robots = [...page.body.matchAll(/<meta\b[^>]*name="robots"[^>]*>/g)]
      .map(([tag]) => tag.match(/\bcontent="([^"]*)"/)?.[1] ?? '');
    check404Html(page, `${p} 404 is noindex`,
      robots.length > 0 && robots.every((c) => /\bnoindex\b/.test(c)), `robots ${JSON.stringify(robots)}`);
  }

  console.log('\nContact');
  // A large negative offset on the honeypot stretches RTL pages horizontally.
  const contactPage = await fetchPage('/contact');
  check('contact honeypot has no large offset',
    !/left:\s*-\d{4,}px/.test(contactPage.body));
  // The rate-limiter sequence needs a client IP we control via x-forwarded-for. Vercel overwrites
  // that header, so against a deployed URL it would false-fail and lock the runner's real IP out
  // of the form for 10 minutes: run it on localhost only.
  const isLocalBase = ['localhost', '127.0.0.1'].includes(new URL(BASE).hostname);
  const honeypotRes = await fetch(BASE + '/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': randomTestIp() },
    body: JSON.stringify({ name: 'x', email: 'x@example.com', message: 'x', website: 'bot' }),
  });
  const honeypotJson = await honeypotRes.json().catch(() => null);
  check('honeypot still traps bots',
    honeypotRes.status === 200 && honeypotJson?.success === true,
    `got ${honeypotRes.status} ${JSON.stringify(honeypotJson)}`);

  // Task 20 (SEC-01): the contact API rate-limits per client. Every request carries the
  // honeypot field so none can reach emailjs.send (no email is ever sent by this check).
  const limiterIp = randomTestIp();
  const limiterStatuses = [];
  let limited;
  for (let i = 0; isLocalBase && i < 6; i++) {
    const r = await fetch(BASE + '/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': limiterIp },
      body: JSON.stringify({ name: 'x', email: 'x@example.com', message: 'x', website: 'bot' }),
    });
    limiterStatuses.push(r.status);
    limited = r;
  }
  const limitedJson = limited ? await limited.json().catch(() => null) : null;
  if (!isLocalBase) {
    skip('contact API rate limiter (5 then 429)', 'deployed base: the host overwrites x-forwarded-for and the run would lock out the runner IP');
  } else {
  check('contact API allows 5 requests then returns 429',
    limiterStatuses.slice(0, 5).every((s) => s === 200) && limiterStatuses[5] === 429,
    `statuses ${limiterStatuses.join(',')}`);
  check('429 carries Retry-After and the error body',
    Number(limited.headers.get('retry-after')) > 0 &&
      limitedJson?.success === false && limitedJson?.error === 'Too many requests',
    `retry-after ${limited.headers.get('retry-after')} body ${JSON.stringify(limitedJson)}`);
  }

  // Pure limiter (lib is ESM but package.json has no "type": load it via a data: URL).
  const limiterSrc = readFileSync(new URL('../lib/rate-limit.js', import.meta.url), 'utf8');
  const { createRateLimiter } = await import(
    'data:text/javascript;base64,' + Buffer.from(limiterSrc).toString('base64'));
  const rl = createRateLimiter({ limit: 2, windowMs: 1000 });
  const r1 = rl('k', 0), r2 = rl('k', 100), r3 = rl('k', 200), r4 = rl('other', 200);
  check('limiter blocks past the limit with retryAfterSec, per key',
    r1.allowed && r2.allowed && !r3.allowed && r3.retryAfterSec === 1 && r4.allowed,
    JSON.stringify([r1, r2, r3, r4]));
  check('limiter window expires', rl('k', 1000).allowed && rl('k', 1001).allowed && !rl('k', 1002).allowed);

  console.log('\nIdentity');
  const NAME = { en: 'Eng Mohammad Alamury', ar: 'م. محمد العموري' };
  const JOB = 'Frontend Team Lead | Senior Frontend Engineer | Technical Leadership';
  // Technical-skill groups of the EN locale file (verbatim profile text): every group except SK-7
  // (engineering practices). 2026-11-19 final review: read from the dictionary instead of a hard-coded
  // copy, so SK-9 (3D), SK-10 (data grids), SK-11 (web) and later additions cannot drift.
  const SKILL_GROUPS = JSON.parse(readFileSync('public/locales/en/common.json', 'utf8')).Skills.groups
    .filter((g) => g.id !== 'SK-7');
  // A knowsAbout entry is a skill when it equals a list item, or is the item without its parenthetical
  // detail ("Google Maps JavaScript API" for "Google Maps JavaScript API (geometry, places, geocoding)").
  const isSkill = (k, item) => k === item || item.startsWith(`${k} (`);
  const OLD_NAME = ['Awad', 'Al-Amouri', 'Al Amouri', 'عوض'];
  const unescape = (v) => v.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
  const idMeta = (html, attr, key) => {
    const m = html.match(new RegExp(`<meta[^>]+${attr}="${key}"[^>]*>`));
    const c = m && m[0].match(/content="([^"]*)"/);
    return c ? unescape(c[1]) : '';
  };
  const idPages = [
    ['/', 'en', true], ['/ar', 'ar', true],
    ['/portfolio', 'en', false], ['/ar/portfolio', 'ar', false],
    ['/contact', 'en', false], ['/ar/contact', 'ar', false],
    ...CASE_STUDY_SLUGS.flatMap((s) => [[`/portfolio/${s}`, 'en', false], [`/ar/portfolio/${s}`, 'ar', false]]),
  ];
  for (const [path, loc, isHome] of idPages) {
    const pg = await fetchPage(path);
    const title = unescape((pg.body.match(/<title[^>]*>([\s\S]*?)<\/title>/) ?? [])[1] ?? '');
    const ogTitle = idMeta(pg.body, 'property', 'og:title');
    check(`${path} <title> contains "${NAME[loc]}"`, title.includes(NAME[loc]), `got ${JSON.stringify(title)}`);
    check(`${path} og:title contains "${NAME[loc]}"`, ogTitle.includes(NAME[loc]), `got ${JSON.stringify(ogTitle)}`);
    if (isHome) {
      // Final review 2026-11-19: the home <title> is name | Hero.metaTitle (ID-0.M1), sized for result
      // pages; the full job title (JOB) moved out of it and is still checked in the Person JSON-LD below.
      const hd = JSON.parse(readFileSync(`public/locales/${loc}/common.json`, 'utf8'));
      const wantHome = `${NAME[loc]} | ${hd.Hero.metaTitle.text}`;
      check(`${path} <title> and og/twitter title are "${NAME[loc]} | Hero.metaTitle" (<= ${SEO_TITLE_MAX} chars)`,
        title === wantHome && ogTitle === wantHome && idMeta(pg.body, 'name', 'twitter:title') === wantHome &&
          [...title].length <= SEO_TITLE_MAX, `got ${JSON.stringify(title)} (${[...title].length})`);
      const homeDesc = hd.Hero.metaDescription.text;
      check(`${path} meta description (and og/twitter) is Hero.metaDescription (<= ${SEO_DESC_MAX} chars)`,
        idMeta(pg.body, 'name', 'description') === homeDesc && idMeta(pg.body, 'property', 'og:description') === homeDesc &&
          idMeta(pg.body, 'name', 'twitter:description') === homeDesc && [...homeDesc].length <= SEO_DESC_MAX,
        `got ${JSON.stringify(idMeta(pg.body, 'name', 'description'))}`);
      check(`${path} the full headline is still shown on the page`,
        unescape(pg.body).includes(hd.Hero.headline.text), 'Hero.headline text not found');
    } else if (path.endsWith('/contact')) {
      // The contact description is Contact.metaDescription (ID-6.M2); the full ID-6 sentence stays on the page.
      const cd = JSON.parse(readFileSync(`public/locales/${loc}/common.json`, 'utf8')).Contact;
      check(`${path} meta description (and og/twitter) is Contact.metaDescription (<= ${SEO_DESC_MAX} chars)`,
        idMeta(pg.body, 'name', 'description') === cd.metaDescription.text &&
          idMeta(pg.body, 'property', 'og:description') === cd.metaDescription.text &&
          idMeta(pg.body, 'name', 'twitter:description') === cd.metaDescription.text &&
          [...cd.metaDescription.text].length <= SEO_DESC_MAX,
        `got ${JSON.stringify(idMeta(pg.body, 'name', 'description'))}`);
      check(`${path} the full target-roles sentence is still shown on the page`,
        unescape(pg.body).includes(cd.intro.text), 'Contact.intro text not found');
    }
    const hits = OLD_NAME.filter((w) => pg.body.includes(w));
    check(`${path} HTML contains no old-name string`, hits.length === 0, `found ${hits.join(', ')}`);
  }
  for (const [path, loc] of [['/', 'en'], ['/ar', 'ar']]) {
    const pg = await fetchPage(path);
    const lds = [...pg.body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]));
    const person = lds.find((o) => o['@type'] === 'Person' && o.jobTitle);
    check(`${path} Person JSON-LD present`, !!person, 'no Person block');
    if (person) {
      check(`${path} Person name/alternateName`,
        person.name === 'Mohammad Alamury' && person.alternateName === 'محمد العموري',
        `got ${person.name} / ${person.alternateName}`);
      check(`${path} Person jobTitle`, person.jobTitle === JOB, `got ${person.jobTitle}`);
      // The unifi Solutions employment ended on 15 November 2026 (profile CA-1); worksFor means a current
      // employer, so the Person block carries none (schema.org has no "former employer" property).
      check(`${path} Person has no worksFor (no current employer)`, !('worksFor' in person),
        `got ${JSON.stringify(person.worksFor)}`);
      const ka = person.knowsAbout ?? [];
      const extra = ka.filter((k) => !SKILL_GROUPS.some((g) => g.list.some((item) => isSkill(k, item))));
      check(`${path} Person knowsAbout is a non-empty subset of the technical skill groups`,
        ka.length > 0 && extra.length === 0, `outside the profile: ${extra.join(', ')}`);
      const missing = SKILL_GROUPS
        .filter((g) => !g.list.some((item) => ka.some((k) => isSkill(k, item)))).map((g) => g.id);
      check(`${path} Person knowsAbout covers every technical skill group (incl. SK-9 3D, SK-10 data grids, SK-11 web)`,
        missing.length === 0, `no entry from ${missing.join(', ')}`);
    }
  }
  const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf8'));
  check('manifest name contains "Mohammad Alamury"', manifest.name.includes('Mohammad Alamury'),
    `got ${manifest.name}`);
  check('manifest has no old-name string',
    !OLD_NAME.some((w) => JSON.stringify(manifest).includes(w)), JSON.stringify(manifest));

  console.log('\nSitemap');
  const sm = await fetchPage('/sitemap.xml');
  if (sm.status === 200) {
    const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const paths = locs.map((l) => { try { return new URL(l).pathname; } catch { return l; } });
    for (const { path } of PAGES) {
      check(`sitemap lists ${path}`, paths.includes(path), `has: ${paths.join(', ')}`);
    }
    for (const dead of ['/ar/Contact_Us', '/Contact_Us']) {
      check(`sitemap does NOT list ${dead}`, !paths.includes(dead));
    }
    check('every sitemap URL resolves',
      (await Promise.all(paths.map(async (p) => (await fetchPage(p)).status === 200)))
        .every(Boolean));
    // Case-study entries: monthly, priority 0.8 (EN) / 0.7 (AR: app/sitemap.js lowers each
    // non-default locale by 0.1).
    const entries = [...sm.body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({
      path: new URL(u.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? '/', BASE).pathname,
      changefreq: u.match(/<changefreq>([^<]+)<\/changefreq>/)?.[1],
      priority: Number(u.match(/<priority>([^<]+)<\/priority>/)?.[1]),
    }));
    for (const slug of CASE_STUDY_SLUGS) {
      for (const [path, priority] of [[`/portfolio/${slug}`, 0.8], [`/ar/portfolio/${slug}`, 0.7]]) {
        const e = entries.find((x) => x.path === path);
        check(`sitemap ${path} is monthly, priority ${priority}`,
          !!e && e.changefreq === 'monthly' && e.priority === priority, `got ${JSON.stringify(e)}`);
      }
    }
  } else {
    check('sitemap reachable for detail checks', false, `got ${sm.status}`);
  }

  // S-04: structural checks the per-page assertions above cannot see.
  // Everything here is driven by PAGES, so a new route (e.g. /portfolio/[slug])
  // is covered by adding it to that one list.
  console.log('\nRoute inventory');
  const sitemapPaths = new Set(
    [...(sm.body.matchAll(/<loc>([^<]+)<\/loc>/g))].map((m) => new URL(m[1]).pathname),
  );
  const pagePaths = new Set(PAGES.map((p) => p.path));
  const missingFromSitemap = [...pagePaths].filter((p) => !sitemapPaths.has(p));
  const missingFromPages = [...sitemapPaths].filter((p) => !pagePaths.has(p));
  check('every PAGES route is in sitemap.xml', missingFromSitemap.length === 0,
    `not in sitemap: ${missingFromSitemap.join(', ')}`);
  check('every sitemap.xml URL is in PAGES', missingFromPages.length === 0,
    `not in PAGES: ${missingFromPages.join(', ')}`);

  console.log('\nhreflang and /ar link containment');
  // The language toggle (the anchor with hrefLang="en") legitimately leaves /ar, so
  // it is excluded from the containment check; every other anchor is tested.
  const ASSET_PREFIXES = ['/_next/', '/img/', '/files/', '/og-image.png', '/favicon', '/icon-',
    '/apple-touch-icon.png', '/manifest.json', '/sitemap.xml', '/robots.txt'];
  // Real tested path-link counts after the Task 8 navigation rewrite, set exactly so a removed
  // link is a failure (unlisted pages need >= 1):
  //   /ar 6            = 5 /ar/portfolio#<anchor> project links + 1 /ar/portfolio link.
  //                      Sidebar/footer use bare "#id" on the home page and are not counted.
  //   /ar/portfolio 17 = 10 sidebar /ar/#<id> + 4 footer anchors (home, about, experience, contact)
  //                      + footer /ar/portfolio + page CTAs (/ar and one more /ar/#contact).
  //                      The sidebar no longer has a /ar/portfolio route item (was 13 before).
  //   /ar/contact 15   = 10 sidebar + 4 footer anchors + footer /ar/portfolio.
  // 2026-11-19: the ContactBlock "What I bring" list (8 /ar/#strengths links) was removed, so /ar
  // went 14 -> 6 and /ar/contact 23 -> 15.
  // 2026-11-19 (Platform section): /ar gains 3 /ar/portfolio/<slug> case-study links (6 -> 9);
  // the 11th sidebar item ("platform") adds one /ar/#platform link on /ar/portfolio (17 -> 18)
  // and /ar/contact (15 -> 16).
  // 2026-11-19 (case-study pages): /ar/portfolio gains the 3 /ar/portfolio/<slug> cards of its
  // "Core platform engineering" block (18 -> 21). Each /ar/portfolio/<slug> page has 19 =
  // 11 sidebar /ar/#<id> + 4 footer anchors + footer /ar/portfolio
  // + 2 sibling /ar/portfolio/<slug> cards + the back link /ar/portfolio.
  const MIN_AR_TESTED_LINKS = {
    '/ar': 9,
    '/ar/portfolio': 21,
    '/ar/contact': 16,
    ...Object.fromEntries(CASE_STUDY_SLUGS.map((s) => [`/ar/portfolio/${s}`, 19])),
  };
  const arOf = (p) => (p === '/' ? '/ar' : `/ar${p}`);
  const alternates = (html) => {
    const out = {};
    for (const [tag] of html.matchAll(/<link\b[^>]*>/g)) {
      if (!/\brel="alternate"/.test(tag)) continue;
      const lang = tag.match(/\bhrefLang="([^"]*)"/i)?.[1];
      const href = tag.match(/\bhref="([^"]*)"/)?.[1];
      if (lang && href) out[lang] = href;
    }
    return out;
  };
  const pathOf = (u) => { try { return new URL(u).pathname; } catch { return u; } };

  for (const { path } of PAGES) {
    const isAr = path === '/ar' || path.startsWith('/ar/');
    const enPath = isAr ? (path === '/ar' ? '/' : path.slice(3)) : path;
    const { body } = await fetchPage(path);
    const alt = alternates(body);
    const canon = canonicalHrefs(body)[0];

    check(`${path} hreflang en/ar/x-default are absolute and point at each other's canonical`,
      /^https?:\/\//.test(alt.en ?? '') && /^https?:\/\//.test(alt.ar ?? '') &&
        pathOf(alt.en) === enPath && pathOf(alt.ar) === arOf(enPath) &&
        !!alt['x-default'] && alt['x-default'] === alt.en,
      `got ${JSON.stringify(alt)}`);
    check(`${path} own-locale hreflang equals its canonical`,
      !!canon && (isAr ? alt.ar : alt.en) === canon,
      `canonical ${canon}, alternates ${JSON.stringify(alt)}`);

    // og:locale: exactly one, matching the page's language; no og:locale:alternate
    // (each language has its own URL, linked by hreflang above).
    const ogLocales = [...body.matchAll(/<meta\b[^>]*property="og:locale"[^>]*>/g)]
      .map(([tag]) => tag.match(/\bcontent="([^"]*)"/)?.[1]);
    check(`${path} og:locale is ${isAr ? 'ar_AR' : 'en_US'} with no og:locale:alternate`,
      ogLocales.length === 1 && ogLocales[0] === (isAr ? 'ar_AR' : 'en_US') &&
        !/property="og:locale:alternate"/.test(body),
      `og:locale ${JSON.stringify(ogLocales)}, alternate present: ${/og:locale:alternate/.test(body)}`);

    // 2026-11-19 final review: a route's own `openGraph` replaces the layout's (Next merges metadata
    // shallowly), so every route must set siteName itself; it was missing on all but the home pages.
    const siteNames = [...body.matchAll(/<meta\b[^>]*property="og:site_name"[^>]*>/g)]
      .map(([tag]) => tag.match(/\bcontent="([^"]*)"/)?.[1]);
    check(`${path} og:site_name is the ${isAr ? 'AR' : 'EN'} display name`,
      siteNames.length === 1 && siteNames[0] === NAME[isAr ? 'ar' : 'en'], `got ${JSON.stringify(siteNames)}`);
    // Breadcrumb URLs must be canonical page URLs, never one that redirects (e.g. "/ar/" -> 308 "/ar").
    const crumbLd = [...body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
      .find((j) => j?.['@type'] === 'BreadcrumbList');
    if (crumbLd) {
      const crumbPaths = crumbLd.itemListElement.map((c) => pathOf(c.item));
      check(`${path} BreadcrumbList home item is the ${isAr ? '/ar' : '/'} canonical and no item has a trailing slash`,
        crumbPaths[0] === (isAr ? '/ar' : '/') && crumbPaths.every((p) => p === '/' || !p.endsWith('/')),
        `got ${JSON.stringify(crumbPaths)}`);
    }

    // Reciprocity: the counterpart page must declare the same set back.
    const counterpart = await fetchPage(isAr ? enPath : arOf(path));
    const altBack = alternates(counterpart.body);
    check(`${path} hreflang set is reciprocal with its counterpart`,
      JSON.stringify(altBack) === JSON.stringify(alt),
      `here ${JSON.stringify(alt)} vs there ${JSON.stringify(altBack)}`);

    if (isAr) {
      // The language toggle is the only anchor with hreflang="en": exactly one, leading to
      // this page's English counterpart. It alone may leave /ar, so it is excluded below;
      // any other hreflang anchor is still examined.
      const hrefOf = (tag) => tag.match(/\bhref="([^"]*)"/)?.[1];
      const isToggle = (tag) => /\bhrefLang="en"/i.test(tag);
      const anchors = [...body.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
      const toggles = anchors.filter(isToggle);
      check(`${path} has exactly one hreflang="en" toggle leading to ${enPath}`,
        toggles.length === 1 && hrefOf(toggles[0]) === enPath,
        `found ${toggles.length}: ${toggles.map(hrefOf).join(', ')}`);
      const stray = [];
      let tested = 0;
      for (const tag of anchors) {
        if (isToggle(tag)) continue;
        const href = hrefOf(tag);
        if (!href || href.startsWith('//') || !(href.startsWith('/') || href.startsWith('#'))) continue;
        if (ASSET_PREFIXES.some((a) => href.startsWith(a))) continue;
        if (href.startsWith('#')) continue; // in-page hash link: cannot leave /ar, not tested
        tested += 1;
        if (href !== '/ar' && !href.startsWith('/ar/') && !href.startsWith('/ar#')) stray.push(href);
      }
      // Anti-vacuity: count only anchors actually containment-tested (path links; hash,
      // asset and toggle anchors are skipped). Per-page minimums come from the real tested
      // counts (see MIN_AR_TESTED_LINKS); a markup/regex change matching nothing must fail.
      const minTested = MIN_AR_TESTED_LINKS[path] ?? 1;
      check(`${path} link-containment tested >= ${minTested} path links`,
        tested >= minTested, `tested ${tested}`);
      check(`${path} internal links stay inside /ar`, stray.length === 0,
        `leaving /ar: ${[...new Set(stray)].join(', ')}`);
    }
  }

  console.log('\nStructured data');
  for (const { path } of PAGES) {
    const { body } = await fetchPage(path);
    const blocks = [...body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => m[1]);
    const parsed = [];
    let parseError = null;
    for (const b of blocks) {
      try { parsed.push(JSON.parse(b)); } catch (e) { parseError = e.message; }
    }
    check(`${path} JSON-LD blocks all parse (${blocks.length} found)`,
      blocks.length >= 3 && parseError === null,
      parseError ?? `expected at least 3 blocks, found ${blocks.length}`);
    const person = parsed.find((j) => j['@type'] === 'Person');
    const img = person?.image;
    check(`${path} Person JSON-LD has name, url, image+size, jobTitle, knowsAbout`,
      !!person && !!person.name && !!person.url && !!person.jobTitle &&
        Array.isArray(person.knowsAbout) && person.knowsAbout.length > 0 &&
        !!img?.url && Number(img.width) > 0 && Number(img.height) > 0,
      `person: ${JSON.stringify(person)?.slice(0, 200)}`);
  }

  // Task 16 (S-02): fonts are self-hosted via next/font, no Google Fonts requests.
  for (const p of ['/', '/ar', '/doesnotexist']) {
    const { body } = await fetchPage(p);
    check(`${p} HTML contains no fonts.googleapis.com`,
      !body.includes('fonts.googleapis.com'));
  }

  // Old content: nothing from the previous (full-stack / services) site may remain in <head> or <main>.
  {
    // 2026-11-19: 'Next.js' left the list: it is now profile content (SK-11 "Web & content").
    const DENYLIST = ['8 years', 'Redux', 'full-stack', 'Full-Stack', 'medical', 'hotel', 'StarUML',
      'Services', 'طبي', 'فندق', '٨ سنوات', '8 سنوات'];
    // Arabic terms match as whole words (optionally with a prefix and a ة/ي/اً suffix): the bare
    // substring "طبي" is inside the legitimate word "تطبيق" (application).
    const AR_LETTER = 'ء-ي';
    const ARABIC = /[؀-ۿ]/;
    const escapeRe = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const termRe = (w) => (ARABIC.test(w) && !/[0-9٠-٩]/.test(w)
      ? new RegExp(`(?<![${AR_LETTER}])(?:ال|لل|وال|بال|[وبلكف])?${w}(?:ة|ي|اً|ا|ً)?(?![${AR_LETTER}])`)
      : new RegExp(escapeRe(w)));
    const DENY_RES = DENYLIST.map((w) => [w, termRe(w)]);
    for (const { path } of PAGES) {
      const { body } = await fetchPage(path);
      const head = body.match(/<head[\s\S]*?<\/head>/)?.[0] ?? '';
      const main = body.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
      const hits = DENY_RES.filter(([, re]) => re.test(head) || re.test(main)).map(([w]) => w);
      check(`${path} has no old content in <head>/<main> (${DENYLIST.length} terms)`,
        head.length > 0 && main.length > 0 && hits.length === 0,
        `found: ${hits.join(', ') || '(head/main not found)'}`);
    }
  }

  // Locale parity: EN and AR common.json must have identical structure (keys, array lengths, item ids).
  {
    const shape = (v) => {
      if (Array.isArray(v)) return v.map(shape);
      if (v && typeof v === 'object') {
        const o = {};
        for (const k of Object.keys(v).sort()) o[k] = k === 'id' && typeof v[k] === 'string' ? v[k] : shape(v[k]);
        return o;
      }
      return 's';
    };
    const firstDiff = (a, b, path = '') => {
      if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) return `${path || '(root)'} array length ${a.length} vs ${b.length}`;
        for (let i = 0; i < a.length; i++) {
          const d = firstDiff(a[i], b[i], `${path}[${i}]`);
          if (d) return d;
        }
        return null;
      }
      if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
          const kp = path ? `${path}.${k}` : k;
          if (!(k in a)) return `${kp} missing in en`;
          if (!(k in b)) return `${kp} missing in ar`;
          const d = firstDiff(a[k], b[k], kp);
          if (d) return d;
        }
        return null;
      }
      return a === b ? null : `${path || '(root)'} differs: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
    };
    const en = shape(JSON.parse(readFileSync('public/locales/en/common.json', 'utf8')));
    const ar = shape(JSON.parse(readFileSync('public/locales/ar/common.json', 'utf8')));
    const diff = firstDiff(en, ar);
    check('locale EN/AR structure identical (keys, array lengths, ids)', diff === null, diff ?? '');
  }

  console.log('\nProjects');
  {
    // The five project anchors on /portfolio; every home "Read the full project" link
    // (/portfolio#x, /ar/portfolio#x) must target one of them (PROJECT_ANCHORS in lib/site.js).
    const ANCHORS = ['normalization', 'features', 'fleet', 'reports', 'reliability'];
    for (const [portfolio, home, base] of [['/portfolio', '/', ''], ['/ar/portfolio', '/ar', '/ar']]) {
      const pf = await fetchPage(portfolio);
      for (const a of ANCHORS) {
        check(`${portfolio} has id="${a}"`, pf.body.includes(`id="${a}"`));
      }
      const h = await fetchPage(home);
      const targets = [...h.body.matchAll(/href="([^"]*)"/g)]
        .map((m) => m[1])
        .filter((href) => href.startsWith(`${base}/portfolio#`))
        .map((href) => href.slice(`${base}/portfolio#`.length));
      check(`${home} has ${ANCHORS.length} project links to ${portfolio}#`,
        targets.length === ANCHORS.length, `found ${targets.length}`);
      const bad = targets.filter((t) => !ANCHORS.includes(t));
      check(`${home} project links target existing anchors`, bad.length === 0, `unknown: ${bad.join(', ')}`);
    }
  }

  console.log('\nPlatform case-study cards');
  {
    const SLUGS = CASE_STUDY_SLUGS;
    for (const [home, base] of [['/', ''], ['/ar', '/ar']]) {
      const { body } = await fetchPage(home);
      // SectionShell renders no nested <section>, so the first </section> closes #platform.
      const section = body.match(/<section\b[^>]*\bid="platform"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
      check(`${home} has a #platform section`, section !== '');
      const links = [...section.matchAll(/<a\b[^>]*>/g)].map(([tag]) => ({
        href: tag.match(/\bhref="([^"]*)"/)?.[1] ?? '',
        describedBy: tag.match(/\baria-describedby="([^"]*)"/)?.[1] ?? '',
      }));
      const hrefs = links.map((l) => l.href);
      const want = SLUGS.map((s) => `${base}/portfolio/${s}`);
      check(`${home} #platform has exactly ${SLUGS.length} links, to ${base}/portfolio/<slug> in order`,
        JSON.stringify(hrefs) === JSON.stringify(want), `got ${JSON.stringify(hrefs)}`);
      const h3Ids = new Set([...section.matchAll(/<h3\b[^>]*\bid="([^"]*)"/g)].map((m) => m[1]));
      const undescribed = links.filter((l) => !l.describedBy || !h3Ids.has(l.describedBy));
      check(`${home} #platform links are described by an h3 id in the section`,
        links.length > 0 && undescribed.length === 0,
        `undescribed: ${undescribed.map((l) => `${l.href} -> "${l.describedBy}"`).join(', ')}`);
      const ids = links.map((l) => l.describedBy);
      check(`${home} #platform link descriptions are distinct and each id occurs once on the page`,
        new Set(ids).size === ids.length &&
          ids.every((id) => (body.match(new RegExp(`\\bid="${id}"`, 'g')) ?? []).length === 1),
        `ids ${JSON.stringify(ids)}`);
    }
  }

  console.log('\nNavigation, section ids and hero');
  {
    // Deliberately a literal copy of SECTION_IDS (lib/site.js): the order is the contract,
    // so swapping two ids in the source must fail here.
    const SECTION_IDS = ['home', 'about', 'experience', 'platform', 'projects', 'leadership',
      'approach', 'ai', 'skills', 'strengths', 'contact'];
    for (const [path, base] of [['/', ''], ['/ar', '/ar']]) {
      const { body } = await fetchPage(path);
      const sectionIds = [...body.matchAll(/<section\b[^>]*\bid="([^"]*)"/g)].map((m) => m[1]);
      check(`${path} has <section id> for every SECTION_IDS entry, in order`,
        JSON.stringify(sectionIds.filter((id) => SECTION_IDS.includes(id))) === JSON.stringify(SECTION_IDS),
        `got ${JSON.stringify(sectionIds)}`);

      const parts = [...body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
        .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
        .find((j) => j?.['@type'] === 'WebPage')?.hasPart ?? [];
      const want = SECTION_IDS.filter((id) => id !== 'home');
      check(`${path} WebPage JSON-LD hasPart selectors are SECTION_IDS minus home`,
        JSON.stringify(parts.map((p) => p.cssSelector)) === JSON.stringify(want.map((id) => `#${id}`)),
        `got ${JSON.stringify(parts.map((p) => p.cssSelector))}`);

      const nav = body.match(/<nav\b[^>]*aria-label="Main Navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
      const hrefs = [...nav.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map((m) => m[1]);
      check(`${path} sidebar has exactly ${SECTION_IDS.length} nav links ending #<id>, in order`,
        JSON.stringify(hrefs) === JSON.stringify(SECTION_IDS.map((id) => `#${id}`)),
        `got ${JSON.stringify(hrefs)}`);

      // Hero: the server HTML carries the static first role inside the aria-live container and
      // never the animated typer (HomeSection starts with reduced-motion state null).
      const live = body.match(/aria-live="polite"[^>]*>([\s\S]*?)<\/span><\/div>/)?.[1] ?? '';
      check(`${path} server-rendered hero has static "Frontend Team Lead" in aria-live, no react-typed`,
        live.includes('Frontend Team Lead') && !body.includes('data-testid="react-typed"'),
        `aria-live content: ${live.slice(0, 120)}; react-typed present: ${body.includes('react-typed')}`);
    }
    // The case-study pages share the /portfolio sidebar: links to the home page's sections, written as the
    // home URL + #id (/#about, /ar#about). /ar/#about would take a 308 hop to /ar#about (live defect 2026-11-23).
    for (const [path, base] of [['/portfolio', ''], ['/ar/portfolio', '/ar'],
      ...CASE_STUDY_SLUGS.flatMap((s) => [[`/portfolio/${s}`, ''], [`/ar/portfolio/${s}`, '/ar']])]) {
      const { body } = await fetchPage(path);
      const nav = body.match(/<nav\b[^>]*aria-label="Main Navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
      const hrefs = [...nav.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map((m) => m[1]);
      const home = base || '/';
      check(`${path} sidebar nav hrefs are ${home}#<id> for every SECTION_IDS entry, in order`,
        JSON.stringify(hrefs) === JSON.stringify(SECTION_IDS.map((id) => `${home}#${id}`)),
        `got ${JSON.stringify(hrefs)}`);
      check(`${path} has no section link through a redirecting /ar/#`, !body.includes('href="/ar/#'),
        `found ${(body.match(/href="\/ar\/#[^"]*"/g) ?? []).slice(0, 3).join(', ')}`);
    }
  }

  console.log('\nLocalised structured data and the contact page');
  {
    // Final-review fix wave (M1, M4). Expected values come from the locale files, so the checks cannot drift from the copy.
    const dict = (lang) => JSON.parse(readFileSync(`public/locales/${lang}/common.json`, 'utf8'));
    const decode = (s) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
    const ldOf = (body, type) => [...body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
      .find((j) => j?.['@type'] === type);
    for (const [lang, base] of [['en', ''], ['ar', '/ar']]) {
      const d = dict(lang);
      for (const [page, second] of [['/contact', d.Contact.contact], ['/portfolio', d.PortfolioPage.title]]) {
        const path = `${base}${page}`;
        const names = (ldOf((await fetchPage(path)).body, 'BreadcrumbList')?.itemListElement ?? []).map((x) => x.name);
        check(`${path} BreadcrumbList names are the ${lang.toUpperCase()} home label and page title`,
          JSON.stringify(names) === JSON.stringify([d.Sidebar.home, second]), `got ${JSON.stringify(names)}`);
      }
      const home = base || '/';
      const homeBody = (await fetchPage(home)).body;
      const pageName = ldOf(homeBody, 'WebPage')?.name ?? '';
      check(`${home} WebPage JSON-LD name starts with the ${lang.toUpperCase()} home label`,
        pageName.startsWith(`${d.Sidebar.home} | `), `got ${JSON.stringify(pageName)}`);
      // Section names in hasPart are the sidebar labels of the same locale (no English on /ar).
      const partNames = (ldOf(homeBody, 'WebPage')?.hasPart ?? []).map((p) => p.name);
      const wantParts = Object.keys(d.Sidebar).filter((k) => k !== 'home' && !['name', 'profilePhotoAlt'].includes(k))
        .map((k) => d.Sidebar[k]);
      check(`${home} WebPage JSON-LD hasPart names are the ${lang.toUpperCase()} sidebar labels, in order`,
        JSON.stringify(partNames) === JSON.stringify(wantParts), `got ${JSON.stringify(partNames)}`);
      // The contact page's <title>, h1 and breadcrumb all use the one Contact.contact label.
      const contactBody = (await fetchPage(`${base}/contact`)).body;
      const contactTitle = decode(contactBody.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
      const contactH1 = decode(contactBody.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
      check(`${base}/contact <title> and h1 use the ${lang.toUpperCase()} Contact.contact label`,
        contactTitle.startsWith(`${d.Contact.contact} | `) && contactH1 === d.Contact.contact,
        `got title ${JSON.stringify(contactTitle)}, h1 ${JSON.stringify(contactH1)}`);
      // The contact "What I bring" list (Strengths titles) was removed on 2026-11-19 (profile Appendix B).
      // Same rule for /portfolio (final review 2026-11-19: its title was a hard-coded "Selected Work").
      const pfBody = (await fetchPage(`${base}/portfolio`)).body;
      const pfTitle = decode(pfBody.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
      const pfH1 = decode(pfBody.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
      check(`${base}/portfolio <title> and h1 use the ${lang.toUpperCase()} PortfolioPage.title label`,
        pfTitle.startsWith(`${d.PortfolioPage.title} | `) && pfH1 === d.PortfolioPage.title,
        `got title ${JSON.stringify(pfTitle)}, h1 ${JSON.stringify(pfH1)}`);
      // Its description is the search description PR-0.M2 (case studies + selected work), on meta/og/twitter.
      const pfDesc = d.PortfolioPage.metaDescription.text;
      const pfMeta = (attr, key) => decode(pfBody.match(new RegExp(`<meta[^>]+${attr}="${key}"[^>]+content="([^"]*)"`))?.[1] ?? '');
      check(`${base}/portfolio meta description (and og/twitter) is PortfolioPage.metaDescription (<= ${SEO_DESC_MAX} chars)`,
        pfMeta('name', 'description') === pfDesc && pfMeta('property', 'og:description') === pfDesc &&
          pfMeta('name', 'twitter:description') === pfDesc && [...pfDesc].length <= SEO_DESC_MAX,
        `got ${JSON.stringify(pfMeta('name', 'description'))}`);
    }

    // Repetition round (2026-11-23): on the home page the hero headline (ID-4), the target roles (ID-6) and
    // what I want to do in them (SU-4) each appear once -- the footer no longer repeats the headline and
    // About no longer repeats the roles shown in Contact.
    console.log('\nNo repeated copy on the home page');
    for (const [lang, home] of [['en', '/'], ['ar', '/ar']]) {
      const d = dict(lang);
      const text = decode((await fetchPage(home)).body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '))
        .replace(/\s+/g, ' ');
      for (const [label, s] of [['hero headline (ID-4)', d.Hero.headline.text], ['target roles (ID-6)', d.Contact.intro.text],
        ['role goals (SU-4)', d.Contact.goal.text]]) {
        const n = text.split(s.replace(/\s+/g, ' ')).length - 1;
        check(`${home} shows the ${label} exactly once`, n === 1, `found ${n}`);
      }
    }

    // Professional references (2026-11-23): the website only says they are available upon request (SU-5, in
    // Contact); the references themselves are in the CV PDFs only. No page and no locale file may name them.
    console.log('\nProfessional references');
    const REFERENCE_NAMES = ['Yazan', 'Rifae', 'Rifai', 'Bashar', 'يزن الرفاعي', 'بشار طه'];
    for (const [lang, pages] of [['en', ['/', '/contact', '/portfolio']], ['ar', ['/ar', '/ar/contact', '/ar/portfolio']]]) {
      const sentence = dict(lang).Contact.references.text;
      for (const path of pages) {
        const body = (await fetchPage(path)).body;
        if (path !== pages[2]) {
          // Visible markup only: the dictionary also travels in the page's script payload.
          const shown = decode(body.replace(/<script[\s\S]*?<\/script>/g, ''));
          check(`${path} Contact says "${sentence}"`, shown.includes(sentence), 'sentence missing');
        }
        const named = REFERENCE_NAMES.filter((n) => body.includes(n));
        check(`${path} names no professional reference`, named.length === 0, `found ${named.join(', ')}`);
      }
      const localeText = readFileSync(`public/locales/${lang}/common.json`, 'utf8');
      const inLocale = REFERENCE_NAMES.filter((n) => localeText.includes(n));
      check(`${lang} locale names no professional reference`, inLocale.length === 0, `found ${inLocale.join(', ')}`);
    }

    // CV download (2026-11-22): the sidebar links to the page language's PDF (lib/site.js CV_FILES) with
    // `download` and the localized Layout.downloadCv label; both PDFs are served as application/pdf.
    console.log('\nCV download');
    const CV = {
      en: '/files/cv/Eng-Mohammad-Alamury-CV-EN.pdf',
      ar: '/files/cv/Eng-Mohammad-Alamury-CV-AR.pdf',
    };
    for (const [lang, file] of Object.entries(CV)) {
      const r = await fetch(new URL(file, BASE));
      const bytes = Buffer.from(await r.arrayBuffer());
      check(`${file} is served as a PDF`, r.status === 200 && /application\/pdf/.test(r.headers.get('content-type') ?? '') &&
        bytes.subarray(0, 5).toString() === '%PDF-', `status ${r.status}, ${r.headers.get('content-type')}`);
      const label = dict(lang).Layout.downloadCv;
      for (const path of lang === 'en' ? ['/', '/portfolio', '/portfolio/base-map', '/contact'] : ['/ar', '/ar/portfolio', '/ar/portfolio/base-map', '/ar/contact']) {
        const { body } = await fetchPage(path);
        const links = [...body.matchAll(/<a\b[^>]*>/g)].map(([t]) => t).filter((t) => t.includes('/files/cv/'));
        check(`${path} sidebar has one CV download link to ${file}, labelled "${label}"`,
          links.length === 1 && links[0].includes(`href="${file}"`) && /\bdownload="[^"]+\.pdf"/.test(links[0]) &&
            decode(links[0].match(/aria-label="([^"]*)"/)?.[1] ?? '') === label,
          `got ${JSON.stringify(links)}`);
      }
    }

    // Contact phone and employment dates (2026-11-22). The phone has one source (lib/site.js PHONE_E164): the
    // tel: link, the WhatsApp link (digits only, as wa.me requires), the Person JSON-LD and the shown number
    // must all carry it, and the replaced number must not appear anywhere. The unifi Solutions period comes
    // from the locale (Experience.jobs[CA-1].dates, profile-verbatim) and must be shown on the home page.
    console.log('\nContact phone and employment dates');
    const PHONE = { e164: '+963956770308', display: '+963 956 770 308' };
    const OLD_PHONE = /984\s?342\s?169/;
    for (const [lang, home, contact] of [['en', '/', '/contact'], ['ar', '/ar', '/ar/contact']]) {
      const homeBody = (await fetchPage(home)).body;
      const contactBody = (await fetchPage(contact)).body;
      for (const [path, body] of [[home, homeBody], [contact, contactBody]]) {
        check(`${path} has no trace of the replaced phone number`, !OLD_PHONE.test(body), 'old number found');
        check(`${path} Person telephone is ${PHONE.e164}`, ldOf(body, 'Person')?.telephone === PHONE.e164,
          `got ${ldOf(body, 'Person')?.telephone}`);
        check(`${path} shows ${PHONE.display} (footer)`, decode(body).includes(PHONE.display), 'display number missing');
      }
      check(`${contact} has a tel:${PHONE.e164} link`, contactBody.includes(`href="tel:${PHONE.e164}"`), 'tel link missing');
      const wa = contactBody.match(/href="(https:\/\/wa\.me\/[^"]*)"/)?.[1] ?? '';
      check(`${contact} WhatsApp link is wa.me/${PHONE.e164.slice(1)} with the localized message`,
        decode(wa).startsWith(`https://wa.me/${PHONE.e164.slice(1)}?text=`) &&
          decodeURIComponent(decode(wa).split('?text=')[1] ?? '') === dict(lang).ContactForm.whatsappMessage,
        `got ${wa}`);
      const dates = dict(lang).Experience.jobs.find((j) => j.id === 'CA-1').dates;
      check(`${home} shows the unifi Solutions period "${dates}"`, decode(homeBody).includes(dates), 'dates missing');
    }

    console.log('\nCase-study pages and the /portfolio case-study block');
    // Expected values come from the locale files (CaseStudies, Platform, PortfolioPage, Sidebar), so
    // the checks cannot drift from the copy; slugs come from the literal CASE_STUDY_SLUGS above.
    const mainOf = (body) => body.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
    const anchorsOf = (html) => [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => ({
      href: tag.match(/\bhref="([^"]*)"/)?.[1] ?? '',
      describedBy: tag.match(/\baria-describedby="([^"]*)"/)?.[1] ?? '',
    }));
    const idCount = (html, id) => (html.match(new RegExp(`\\bid="${id}"`, 'g')) ?? []).length;
    const metaOf = (html, attr, key) => decode(
      html.match(new RegExp(`<meta[^>]+${attr}="${key}"[^>]+content="([^"]*)"`))?.[1] ?? '');
    const h2Texts = (html) => [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => decode(m[1]));
    for (const [lang, base] of [['en', ''], ['ar', '/ar']]) {
      const d = dict(lang);
      const cs = d.CaseStudies;
      const L = lang.toUpperCase();
      check(`${L} CaseStudies.items slugs are CASE_STUDY_SLUGS, in order`,
        JSON.stringify(cs.items.map((s) => s.slug)) === JSON.stringify(CASE_STUDY_SLUGS),
        `got ${JSON.stringify(cs.items.map((s) => s.slug))}`);

      for (const study of cs.items) {
        const path = `${base}/portfolio/${study.slug}`;
        const { status, body } = await fetchPage(path);
        if (status !== 200) {
          check(`${path} returns 200 for the case-study checks`, false, `got ${status}`);
          continue;
        }
        const main = mainOf(body);
        const text = decode(main.replace(/<script[\s\S]*?<\/script>/g, ''));
        const title = decode(body.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
        // Search metadata (final review 2026-11-19): the short metaTitle/metaDescription, not the full
        // title/tagline, which stay on the page (h1 and intro, checked below and in the completeness check).
        const wantTitle = `${study.metaTitle.text} | ${NAME[lang]}`;
        const wantDesc = study.metaDescription.text;
        check(`${path} <title> is the study metaTitle | ${L} name`, title === wantTitle,
          `got ${JSON.stringify(title)}`);
        check(`${path} og:title and twitter:title equal the <title>`,
          metaOf(body, 'property', 'og:title') === wantTitle && metaOf(body, 'name', 'twitter:title') === wantTitle,
          `og ${JSON.stringify(metaOf(body, 'property', 'og:title'))}`);
        check(`${path} meta description (and og/twitter) is the study metaDescription`,
          metaOf(body, 'name', 'description') === wantDesc &&
            metaOf(body, 'property', 'og:description') === wantDesc &&
            metaOf(body, 'name', 'twitter:description') === wantDesc,
          `got ${JSON.stringify(metaOf(body, 'name', 'description'))}`);
        check(`${path} search metadata fits result pages (title <= ${SEO_TITLE_MAX}, description <= ${SEO_DESC_MAX} chars)`,
          [...title].length <= SEO_TITLE_MAX && [...wantDesc].length <= SEO_DESC_MAX,
          `title ${[...title].length}, description ${[...wantDesc].length}`);
        check(`${path} the full study title and tagline are still shown on the page`,
          text.includes(study.title) && text.includes(study.tagline.text), 'full title or tagline missing from <main>');
        check(`${path} og:url is the page path`, pathOf(metaOf(body, 'property', 'og:url')) === path,
          `got ${metaOf(body, 'property', 'og:url')}`);
        const h1 = decode(body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
        check(`${path} <h1> is the study title`, h1 === study.title, `got ${JSON.stringify(h1)}`);

        const crumbs = ldOf(body, 'BreadcrumbList')?.itemListElement ?? [];
        check(`${path} BreadcrumbList names are [${L} home, PortfolioPage.title, study title]`,
          JSON.stringify(crumbs.map((c) => c.name)) ===
            JSON.stringify([d.Sidebar.home, d.PortfolioPage.title, study.title]),
          `got ${JSON.stringify(crumbs.map((c) => c.name))}`);
        check(`${path} BreadcrumbList items are ${base || '/'}, ${base}/portfolio, ${path}`,
          JSON.stringify(crumbs.map((c) => pathOf(c.item))) === JSON.stringify([base || '/', `${base}/portfolio`, path]) &&
            crumbs.every((c, i) => c.position === i + 1 && /^https:\/\//.test(c.item)),
          `got ${JSON.stringify(crumbs.map((c) => [c.position, c.item]))}`);

        check(`${path} shows the source-code notice (${cs.sourceNotice.id})`,
          text.includes(cs.sourceNotice.text), 'notice text not found in <main>');
        // Completeness: every string of the study (tagline, facts, sections, credit) is on the page.
        const strings = [
          cs.eyebrow, cs.factsTitle, study.tagline.text,
          ...study.facts.flatMap((f) => [f.label, f.text]),
          ...study.sections.flatMap((s) => s.items.flatMap((it) => [it.lead, it.text, ...(it.list ?? [])])),
          ...(study.credit ? [study.credit.label, study.credit.text] : []),
        ].filter(Boolean);
        const absent = strings.filter((s) => !text.includes(s));
        check(`${path} renders all ${strings.length} strings of ${study.id}`, absent.length === 0,
          `missing: ${absent.map((s) => JSON.stringify(s.slice(0, 60))).join(', ')}`);
        const h2s = h2Texts(main);
        const wantH2 = [...study.sections.map((s) => s.title), cs.othersTitle];
        const noH2 = wantH2.filter((t) => !h2s.includes(t));
        check(`${path} has an <h2> per section plus "${cs.othersTitle}"`, noH2.length === 0,
          `no h2 for: ${noH2.join(' | ')}`);

        // Navigation inside the locale: the two sibling studies (described by their card headings)
        // and the back link to this locale's /portfolio; never a link to the page itself.
        const links = anchorsOf(main);
        const studyLinks = links.filter((l) => l.href.startsWith(`${base}/portfolio/`));
        const siblings = CASE_STUDY_SLUGS.filter((s) => s !== study.slug);
        check(`${path} links to its two sibling studies, in order, and not to itself`,
          JSON.stringify(studyLinks.map((l) => l.href)) ===
            JSON.stringify(siblings.map((s) => `${base}/portfolio/${s}`)),
          `got ${JSON.stringify(studyLinks.map((l) => l.href))}`);
        check(`${path} sibling links are described by other-study-title-<slug>, each id once on the page`,
          studyLinks.length === 2 && studyLinks.every((l, i) => l.describedBy === `other-study-title-${siblings[i]}` &&
            idCount(body, l.describedBy) === 1),
          `got ${JSON.stringify(studyLinks.map((l) => l.describedBy))}`);
        check(`${path} has a back link to ${base}/portfolio`,
          links.some((l) => l.href === `${base}/portfolio`) && text.includes(cs.backLabel),
          `main hrefs: ${links.map((l) => l.href).join(', ')}`);

        // Screenshot gallery (2026-11-22): opt-in per study. A study with `images` renders one carousel
        // region (aria-label CaseStudies.gallery.label) above the "at a glance" card, one <img> per image
        // whose alt is the locale alt (CS-n.Ik, profile-verbatim), in order, each sized (no layout shift),
        // the first not lazy (it is the visible slide); controls labelled from CaseStudies.gallery.
        const galleryRe = /<section\b[^>]*aria-roledescription="carousel"[^>]*>[\s\S]*?<\/section>/g;
        const galleries = main.match(galleryRe) ?? [];
        if (!study.images?.length) {
          check(`${path} has no screenshot gallery (the study has no images)`, galleries.length === 0,
            `found ${galleries.length}`);
        } else {
          const g = galleries[0] ?? '';
          const imgs = [...g.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
          // HTML attribute names are case-insensitive (React writes e.g. srcSet on <source>).
          const attr = (tag, a) => decode(tag.match(new RegExp(`\\b${a}="([^"]*)"`, 'i'))?.[1] ?? '');
          check(`${path} has one screenshot gallery labelled "${cs.gallery.label}"`,
            galleries.length === 1 && attr(g.match(/^<section\b[^>]*>/)[0], 'aria-label') === cs.gallery.label,
            `found ${galleries.length}`);
          check(`${path} gallery images are the ${study.images.length} locale images, alt in order`,
            JSON.stringify(imgs.map((t) => attr(t, 'alt'))) === JSON.stringify(study.images.map((i) => i.alt)),
            `got ${JSON.stringify(imgs.map((t) => attr(t, 'alt').slice(0, 30)))}`);
          check(`${path} every gallery image has width and height (no layout shift)`,
            imgs.length > 0 && imgs.every((t) => /\bwidth="\d+"/.test(t) && /\bheight="\d+"/.test(t)), '');
          check(`${path} the first gallery image is not lazy, the others are`,
            imgs.length > 0 && !/\bloading="lazy"/.test(imgs[0]) && imgs.slice(1).every((t) => /\bloading="lazy"/.test(t)),
            `loading: ${JSON.stringify(imgs.map((t) => attr(t, 'loading')))}`);
          // A slide's optional `note` (e.g. CS-2.I7: the highlight is a presentation overlay) is shown under it.
          const noted = study.images.filter((i) => i.note);
          if (noted.length) {
            const gText = decode(g.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
            check(`${path} gallery shows the ${noted.length} slide note(s) (${noted.map((i) => i.id).join(', ')})`,
              noted.every((i) => gText.includes(i.note)), 'note text missing from the gallery');
          }
          const labels = [...g.matchAll(/<button\b[^>]*aria-label="([^"]*)"/g)].map((m) => decode(m[1]));
          const dots = study.images.map((_, i) => cs.gallery.goTo.replace('{n}', i + 1).replace('{total}', study.images.length));
          check(`${path} gallery controls are labelled prev, "${cs.gallery.goTo}" per image, next`,
            study.images.length < 2 ? labels.length === 0
              : JSON.stringify(labels) === JSON.stringify([cs.gallery.prev, ...dots, cs.gallery.next]),
            `got ${JSON.stringify(labels)}`);
          // Phone crop (2026-11-22): the Graphic Builder hero has a phone-width <source> (art direction);
          // every candidate URL must be served (the optimizer only accepts configured widths).
          if (study.slug === 'graphic-builder') {
            const source = g.match(/<source\b[^>]*>/)?.[0] ?? '';
            const urls = attr(source, 'srcset').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean);
            const firstSlide = g.slice(0, g.indexOf(imgs[0] ?? '\u0000'));
            const served = await Promise.all(urls.map(async (u) => {
              const r = await fetch(new URL(u, BASE), { headers: { Accept: 'image/avif,image/webp,*/*' } });
              return r.status === 200 && /^image\//.test(r.headers.get('content-type') ?? '');
            }));
            check(`${path} hero has a phone crop <source media="(max-width: 639px)"> before the first image`,
              attr(source, 'media') === '(max-width: 639px)' && firstSlide.includes(source) &&
                urls.length > 0 && urls.every((u) => u.includes('01-phone')),
              `source ${JSON.stringify(source.slice(0, 120))}`);
            check(`${path} every phone-crop candidate URL is served as an image`, urls.length > 0 && served.every(Boolean),
              `served ${JSON.stringify(served)}`);
          }
          const factsAt = main.search(new RegExp(`<h2\\b[^>]*>${cs.factsTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h2>`));
          check(`${path} gallery sits above the "${cs.factsTitle}" card`,
            galleries.length === 1 && factsAt > main.indexOf(g), `gallery at ${main.indexOf(g)}, facts h2 at ${factsAt}`);
        }
      }

      // /portfolio: the "Core platform engineering" block (Platform.title as h2 and the three cards)
      // sits above the five projects; the project anchors are checked under "Projects".
      const portfolio = `${base}/portfolio`;
      const pf = mainOf((await fetchPage(portfolio)).body);
      check(`${portfolio} has an <h2> "${d.Platform.title}"`, h2Texts(pf).includes(d.Platform.title),
        `h2s: ${h2Texts(pf).join(' | ')}`);
      const cards = anchorsOf(pf).filter((l) => l.href.startsWith(`${portfolio}/`));
      check(`${portfolio} has exactly 3 case-study links, to ${portfolio}/<slug> in order`,
        JSON.stringify(cards.map((l) => l.href)) === JSON.stringify(CASE_STUDY_SLUGS.map((s) => `${portfolio}/${s}`)),
        `got ${JSON.stringify(cards.map((l) => l.href))}`);
      check(`${portfolio} case-study links are described by portfolio-study-title-<slug>, each id once`,
        cards.length === 3 && cards.every((l, i) => l.describedBy === `portfolio-study-title-${CASE_STUDY_SLUGS[i]}` &&
          idCount(pf, l.describedBy) === 1),
        `got ${JSON.stringify(cards.map((l) => l.describedBy))}`);
      const firstCard = pf.indexOf(`href="${portfolio}/${CASE_STUDY_SLUGS[0]}"`);
      const firstProject = pf.indexOf('id="normalization"');
      check(`${portfolio} case-study block comes before the first project`,
        firstCard !== -1 && firstProject !== -1 && firstCard < firstProject,
        `card at ${firstCard}, first project at ${firstProject}`);
    }
  }

  console.log(`\n${pass} passed, ${skipped} skipped, ${fail} failed`);
  if (fail) {
    console.log('\nFailing checks:');
    failures.forEach((f) => console.log(`  - ${f}`));
  }
  process.exit(fail ? 1 : 0);
}

main().catch((err) => {
  console.error('\nHarness error:', err.message);
  console.error('Is the dev server running? Try: yarn dev');
  process.exit(1);
});
