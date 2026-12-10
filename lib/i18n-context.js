"use client";

import React, { createContext, useContext, useMemo } from "react";
import { defaultLocale } from "@/lib/site";

/**
 * The client-side string lookup.
 *
 * It replaces `react-i18next`, which forced two things this app could not
 * afford once the presentational sections became server components:
 *
 *  1. A module-level i18next singleton whose language had to be mutated
 *     (`i18n.changeLanguage(locale)`) from a render body. That mutation is a
 *     cross-request data race on any server render that is not prerendered --
 *     `next dev` today, and every request the moment anything under [locale]
 *     opts into dynamic rendering. There is no singleton here: the dictionary
 *     arrives as a prop from the server component that knows the route locale,
 *     and travels down React context, so two concurrent renders of different
 *     locales cannot see each other.
 *
 *  2. A static import of BOTH locales' `common.json` (see the deleted `i18n.js`),
 *     which shipped every Arabic string to every English visitor and vice versa.
 *     The server now loads exactly one locale via `getClientDictionary()`.
 *
 * The `t(path)` signature is deliberately identical to i18next's -- dotted
 * paths, missing key returns the key -- so the call sites did not change. The
 * translation files use no interpolation or nesting, so nothing else is needed.
 *
 * i18next's `fallbackLng: "en"` is not reimplemented here: `getDictionary()`
 * merges the requested locale over English before this provider ever sees it,
 * so a key missing from `ar` arrives already filled in with the English string.
 * Returning the path is therefore a last resort for a key missing from *both*
 * locales -- i.e. a typo at the call site.
 */
const I18nContext = createContext(null);

const EMPTY = {};

function resolve(dict, path) {
  if (typeof path !== "string") return path;
  let node = dict;
  for (const segment of path.split(".")) {
    if (node == null || typeof node !== "object") return path;
    node = node[segment];
  }
  return typeof node === "string" ? node : path;
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  return ctx ?? { t: (path) => path, i18n: { language: defaultLocale } };
}

export default function I18nProvider({ children, locale = defaultLocale, dictionary }) {
  const value = useMemo(
    () => ({
      t: (path) => resolve(dictionary ?? EMPTY, path),
      i18n: { language: locale },
    }),
    [dictionary, locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
