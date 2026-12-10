import { headers } from "next/headers";
import DocumentShell from "@/components/DocumentShell";
import NotFoundContent from "@/components/pages/NotFound";
import { getDictionary } from "@/lib/dictionaries";
import { defaultLocale, displayName, locales, LOCALE_HEADER } from "@/lib/site";

// The request's locale, from the header middleware.js sets on every page request (/ar/* -> "ar", the rest
// -> "en"). Paths the middleware does not see (e.g. /anything.html) fall back to the default locale.
// Reading a request header also makes this 404 render per request: on Vercel it previously was one static
// English page served for every miss, which the browser then re-rendered in Arabic for /ar/* (hydration
// errors, English title). Now the server renders <html lang/dir>, copy and title in the visitor's language.
function requestLocale() {
  const locale = headers().get(LOCALE_HEADER);
  return locales.includes(locale) ? locale : defaultLocale;
}

export async function generateMetadata() {
  const locale = requestLocale();
  const d = await getDictionary(locale);
  return {
    title: `${d.NotFound.title} | ${displayName(locale)}`,
    description: d.NotFound.description,
    robots: { index: false, follow: true },
  };
}

// Rendered by Next's `/_not-found` route for any unmatched URL, with a 404 status. It sits above the
// [locale] segment, so it mounts the document shell itself; `notFound` keeps the client shell's
// URL-based localization (LocaleNotFound) and the language toggle's "other locale's home" behaviour.
export default function NotFound() {
  return (
    <DocumentShell locale={requestLocale()} structuredData={false} notFound>
      <NotFoundContent />
    </DocumentShell>
  );
}
