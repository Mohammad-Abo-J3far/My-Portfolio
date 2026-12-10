export const SITE_URL = 'https://mohammad-al-amwry-portfolio.vercel.app';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
// Owner identity: the single source for every place that prints the name or the
// title (metadata, JSON-LD, manifest, footer, OG image source).
export const AUTHOR = 'Mohammad Alamury';
export const AUTHOR_AR = 'محمد العموري';
export const AUTHOR_PREFIX = { en: 'Eng', ar: 'م.' };
export const JOB_TITLE = 'Frontend Team Lead | Senior Frontend Engineer | Technical Leadership';
// Contact phone: the single source for the tel: links, the WhatsApp link, the shown number and the Person
// JSON-LD. E.164 form for links and structured data; the display form groups the digits for reading.
export const PHONE_E164 = '+963956770308';
export const PHONE_DISPLAY = '+963 956 770 308';

// WhatsApp click-to-chat link with a prefilled message. wa.me takes the number as digits only (no "+").
export function whatsappHref(message) {
  return `https://wa.me/${PHONE_E164.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}
export const locales = ['en', 'ar'];
export const defaultLocale = 'en';
// Locales written right-to-left. <html dir>, copy selection and similar RTL
// decisions go through isRtl() instead of comparing against a locale literal.
export const rtlLocales = ['ar'];

// URL prefix of a locale: "" for the default locale (served unprefixed),
// "/<locale>" for every other one.
export function localeBase(locale) {
  return locale === defaultLocale || !locales.includes(locale) ? '' : `/${locale}`;
}

// Open Graph locale tags (og:locale), keyed by locale.
const ogLocales = { en: 'en_US', ar: 'ar_AR' };

export function ogLocale(locale) {
  return ogLocales[locale] ?? ogLocales[defaultLocale];
}

// "Eng Mohammad Alamury" / "م. محمد العموري": prefix + name in the locale's language.
export function displayName(locale) {
  const l = locale === 'ar' ? 'ar' : 'en';
  return `${AUTHOR_PREFIX[l]} ${l === 'ar' ? AUTHOR_AR : AUTHOR}`;
}

export function isRtl(locale) {
  return rtlLocales.includes(locale);
}

// The external URL path of a locale-agnostic path ("", "/", "/portfolio").
// The locale's home is its base ("/" for the default locale, "/ar" otherwise).
export function localizedPath(locale, path = '') {
  const base = localeBase(locale);
  return path === '' || path === '/' ? base || '/' : `${base}${path}`;
}

// Request header set by middleware.js with the request's locale; read by the root app/not-found.js.
export const LOCALE_HEADER = 'x-site-locale';

// Link to a home-page section from another page of the same locale: the locale's home URL + #id, i.e.
// /#about or /ar#about. (`${base}/#id` gave /ar/#about, which takes a 308 hop to /ar#about.)
export function homeSectionHref(base, id) {
  return `${base || '/'}#${id}`;
}

// `alternates.languages` for a locale-agnostic path: one entry per locale plus
// x-default (the default locale's URL). Keys keep the order of `locales`.
export function languageAlternates(path = '') {
  const languages = {};
  for (const l of locales) languages[l] = localizedPath(l, path);
  languages['x-default'] = localizedPath(defaultLocale, path);
  return languages;
}

// The locale a *non-default-prefixed* external path belongs to, or null.
function prefixedLocale(pathname) {
  return (
    locales.find(
      (l) => l !== defaultLocale && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)),
    ) ?? null
  );
}

// English routes are statically generated under the internal /en segment
// (app/[locale]) and rewritten to the unprefixed URL by middleware.js, so
// usePathname() in a client component reports "/en" / "/en/portfolio" rather
// than the address bar's "/" / "/portfolio". /ar keeps its prefix on both
// sides. Client components deriving locale-aware hrefs from usePathname()
// should go through this helper instead of re-deriving the /en strip, so the
// normalization lives in exactly one place.
export function resolveLocale(rawPathname) {
  const raw = rawPathname || '/';
  const internal = `/${defaultLocale}`;
  const pathname =
    raw === internal ? '/' : raw.startsWith(`${internal}/`) ? raw.slice(internal.length) : raw;
  const locale = prefixedLocale(pathname) ?? defaultLocale;
  return { pathname, locale, base: localeBase(locale) };
}

// Link target for the language toggle: the same external path in the other
// locale. Expects the external form (see resolveLocale). With more than two
// locales this would need to take the target locale; today there is one other.
export function swapLocale(pathname) {
  const current = prefixedLocale(pathname);
  if (current) return pathname.slice(localeBase(current).length) || '/';
  const other = locales.find((l) => l !== defaultLocale);
  return `${localeBase(other)}${pathname === '/' ? '' : pathname}`;
}

// In-page anchors of the five projects on /portfolio, keyed by profile heading ID.
// The home "Selected Work" cards link to `/portfolio#<anchor>`; PortfolioContent
// renders each project as `<article id="<anchor>">`.
export const PROJECT_ANCHORS = {
  'PR-1': 'normalization',
  'PR-2': 'features',
  'PR-3': 'fleet',
  'PR-4': 'reports',
  'PR-5': 'reliability',
};

// Case-study pages (app/[locale]/portfolio/[slug]), keyed by profile heading ID: the single source for
// the route's static params, the sitemap and every card that links to a study.
export const CASE_STUDY_SLUGS = {
  'CS-1': 'base-map',
  'CS-2': 'base-table',
  'CS-3': 'graphic-builder',
};

// Locale-correct path of a case-study page: /portfolio/<slug> (en) or /ar/portfolio/<slug>.
export function caseStudyHref(locale, slug) {
  return localizedPath(locale, `/portfolio/${slug}`);
}

// CV PDFs per locale (built by scripts/cv/build-cv.mjs into public/files/cv): the sidebar's download link
// serves the page's language. Unknown locales fall back to the default locale's CV.
export const CV_FILES = {
  en: '/files/cv/Eng-Mohammad-Alamury-CV-EN.pdf',
  ar: '/files/cv/Eng-Mohammad-Alamury-CV-AR.pdf',
};

export function cvHref(locale) {
  return CV_FILES[locale] ?? CV_FILES[defaultLocale];
}

// Home-page section ids in page order: the single source for the sidebar nav,
// its scroll-spy and the WebPage JSON-LD `hasPart`. app/[locale]/page.js renders
// the sections with these ids; "home" is the hero and is not a `hasPart` entry.
export const SECTION_IDS = [
  'home',
  'about',
  'experience',
  'platform',
  'projects',
  'leadership',
  'approach',
  'ai',
  'skills',
  'strengths',
  'contact',
];
