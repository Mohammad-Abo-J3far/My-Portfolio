"use client";

import { use, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import I18nProvider from "@/lib/i18n-context";
import Layout from "@/components/Layout";
import { getClientDictionary, loadDictionary as loadFull } from "@/lib/dictionaries";
import { resolveLocale, isRtl } from "@/lib/site";
import { NotFoundContext } from "@/components/pages/NotFound/NotFoundContext";

// One promise per locale for the module's lifetime, so use() sees the same
// thenable on every render (and, on the server, across requests: the slice is
// a fresh copy that I18nProvider only ever reads). A failed load resolves to null and
// the 404 falls back to the dictionary the server shipped.
const loaded = new Map();
function loadDictionary(locale) {
  if (!loaded.has(locale)) {
    loaded.set(locale, getClientDictionary(locale, loadFull).catch((error) => {
      console.error("[LocaleNotFound] dictionary load failed:", error);
      return null;
    }));
  }
  return loaded.get(locale);
}

/**
 * The site chrome for Next's `/_not-found` route, localized from the URL.
 *
 * `app/not-found.js` sits above the [locale] segment and receives no route
 * params, so the server component cannot know that `/ar/doesnotexist` is
 * Arabic and ships the default locale's dictionary. This client wrapper can:
 * usePathname() reports the requested path both during the server render and
 * in the browser. For any other locale it loads that locale's dictionary with
 * use() -- awaited during the server render (so the HTML is already localized)
 * and fetched as its own chunk in the browser, only on such a 404.
 *
 * Deliberately not a server-side prop: the root not-found tree is serialized
 * into the RSC payload of every page, so passing a second dictionary from
 * `DocumentShell` would ship it to every visitor.
 *
 * Only <html lang/dir>, rendered by the server component `DocumentShell`, is
 * corrected after hydration; Layout and Sidebar follow `dir` through
 * `useDirection`.
 */
export default function LocaleNotFound({ locale: shippedLocale, dictionary, children }) {
  const { locale } = resolveLocale(usePathname());
  const isAr = isRtl(locale);
  const strings =
    locale === shippedLocale ? dictionary : use(loadDictionary(locale)) ?? dictionary;

  useLayoutEffect(() => {
    const html = document.documentElement;
    const previous = { lang: html.lang, dir: html.dir };
    html.lang = locale;
    html.dir = isAr ? "rtl" : "ltr";
    // Hand the server-rendered values back when the 404 unmounts (soft
    // navigation to a real page), so a page whose <html> props equal them is
    // not left with this 404's language.
    return () => {
      html.lang = previous.lang;
      html.dir = previous.dir;
    };
  }, [locale, isAr]);

  return (
    <NotFoundContext.Provider value>
      <I18nProvider locale={locale} dictionary={strings}>
        <Layout isRTL={isAr}>{children}</Layout>
      </I18nProvider>
    </NotFoundContext.Provider>
  );
}
