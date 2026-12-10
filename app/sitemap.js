import { SITE_URL, CASE_STUDY_SLUGS, locales, defaultLocale, localizedPath, languageAlternates } from '@/lib/site';

// Paths are locale-agnostic; each is emitted for both locales. These are every
// page route under app/[locale], including one case-study page per CASE_STUDY_SLUGS entry
// (app/[locale]/portfolio/[slug], read from lib/site.js so a new study needs no edit here);
// home-page sections (/#about …) and project anchors (/portfolio#…) are fragments, not
// URLs, so they are not listed.
// If a new page route is added, add it here and to PAGES in scripts/verify-site.mjs.
const ROUTES = [
  { path: '', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/portfolio', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'monthly' },
  ...Object.values(CASE_STUDY_SLUGS).map((slug) => ({
    path: `/portfolio/${slug}`, priority: 0.8, changeFrequency: 'monthly',
  })),
];

const urlFor = (locale, p) => `${SITE_URL}${localizedPath(locale, p)}`;

export default function sitemap() {
  const lastModified = new Date();

  return ROUTES.flatMap(({ path, priority, changeFrequency }) => {
    // Consistent with the page-level `alternates.languages`, which also carry
    // x-default alongside en and ar (see app/[locale]/layout.js and the
    // route-level metadata in app/[locale]/{portfolio,contact}/page.jsx).
    // Next 13.5's resolveSitemap writes only loc/lastmod/changefreq/priority, so
    // `alternates` is not in sitemap.xml yet; hreflang reaches crawlers through those page-level
    // <link rel="alternate"> tags, which scripts/verify-site.mjs checks.
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([key, localized]) => [key, `${SITE_URL}${localized}`]),
    );

    return locales.map((locale) => ({
      url: urlFor(locale, path),
      lastModified,
      changeFrequency,
      priority: locale === defaultLocale ? priority : Math.round((priority - 0.1) * 10) / 10,
      alternates: { languages },
    }));
  });
}
