import { NextResponse } from 'next/server';
import { locales as LOCALES, defaultLocale as DEFAULT_LOCALE, LOCALE_HEADER } from '@/lib/site';

// LOCALE_HEADER (lib/site.js) carries the page's locale to the root app/not-found.js, which renders above the [locale]
// segment and gets no params: with it the 404 is rendered in the visitor's language on the server (html
// lang/dir, copy, title) and per request -- Vercel no longer serves one cached English 404 for /ar/* misses.
function withLocale(request, locale) {
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);
  return { request: { headers } };
}

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // /en/* must never be a live URL -- it would duplicate every English page.
  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || '/';
    return NextResponse.redirect(url, 308);
  }

  // Non-default locales are served from their own prefix as-is.
  const prefixed = LOCALES.find(
    (l) => l !== DEFAULT_LOCALE && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)),
  );
  if (prefixed) return NextResponse.next(withLocale(request, prefixed));

  // Everything else is English: rewrite into the segment, leaving the URL alone.
  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(url, withLocale(request, DEFAULT_LOCALE));
}

// Everything the middleware must NOT touch, and nothing more:
//   api($|/)   the API route only -- unanchored `api` also swallowed /apidocs,
//              /apiary and anything else starting with those three letters
//   _next/     all framework internals, including /_next/webpack-hmr
//   img/, files/    the real asset directories under public/ (images; the CV PDFs in
//                   files/cv). The locale JSON in public/locales is only ever imported
//                   at build time by lib/dictionaries.js, never fetched, so it is not excluded
//   <name>.<ext>    top-level public files, by explicit extension
//
// A blanket ".*\..*" would be shorter, but it excludes every path containing a
// dot -- /wp-login.php, /.env, /foo.bar -- which then reach the router
// unprefixed, match the single-segment [locale] param and render the English
// home page with a 200. That is a soft-404. The list below is the real public
// surface; app/[locale]/layout.js rejects bad locales as a second layer, so a
// future asset with a new extension can only ever 404, never soft-404.
export const config = {
  matcher: [
    '/((?!api(?:$|/)|_next/|img/|files/|[^/]+\\.(?:avif|css|gif|html|ico|jpeg|jpg|js|json|map|png|svg|txt|webmanifest|webp|woff|woff2|xml)$).*)',
  ],
};
