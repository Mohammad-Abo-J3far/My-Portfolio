import { cache } from 'react';
import { defaultLocale } from './site';

const dictionaries = {
  en: () => import('@/public/locales/en/common.json').then((m) => m.default),
  ar: () => import('@/public/locales/ar/common.json').then((m) => m.default),
};

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (isPlainObject(value)) {
    const out = {};
    for (const key of Object.keys(value)) out[key] = clone(value[key]);
    return out;
  }
  return value;
}

/**
 * `override` wins wherever the key is *present*, recursing into nested objects
 * so a missing leaf falls back to the English leaf rather than dropping its
 * whole branch. Presence, not truthiness: `""` in a locale file is a deliberate
 * translation choice and is preserved.
 *
 * Everything is copied, so the imported JSON module objects -- which are shared
 * across every request -- are never mutated and never leak a live reference
 * into a returned dictionary.
 */
function deepMerge(base, override) {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return clone(override === undefined ? base : override);
  }
  const out = {};
  for (const key of Object.keys(base)) out[key] = clone(base[key]);
  for (const key of Object.keys(override)) out[key] = deepMerge(base[key], override[key]);
  return out;
}

/**
 * The requested locale merged over English.
 *
 * This restores the `fallbackLng: "en"` behaviour that the removed i18next
 * runtime used to provide. Without it a key present in `en` but missing in `ar`
 * fails three different silent ways -- a blank scalar, an empty list, or a
 * TypeError that fails the prerender on nested access -- none of which leaves
 * anything in the HTML to notice. Today the two files have identical structure
 * (every leaf string exists in both), but that is a property of the files, not of the code.
 *
 * Uncached on purpose. Client components (LocaleNotFound) must call this one:
 * React's `cache()` is not usable from the client build in the production SSR
 * path -- it throws "Not implemented" there (observed on `/ar/doesnotexist`,
 * where the swallowed error left the server HTML in English). It is
 * transparent in `next dev`, which is why only a production build shows it.
 */
export async function loadDictionary(locale) {
  const key = dictionaries[locale] ? locale : defaultLocale;
  const fallback = await dictionaries[defaultLocale]();
  if (key === defaultLocale) return clone(fallback);
  return deepMerge(fallback, await dictionaries[key]());
}

/**
 * Same result as loadDictionary, wrapped in react's cache() so the layout shell
 * (DocumentShell) and the page share one merged dictionary per server render.
 * For server components only; treat the result as read-only.
 */
export const getDictionary = cache(loadDictionary);

/**
 * The only top-level groups still read at runtime by client components:
 * HomeSection (`Hero`), ContactBlock (`Contact`, `ContactForm`), Footer
 * (`Footer`, `Sidebar`, `ContactForm`), Layout and the three toggles
 * (`Layout`, `Sidebar`) and the 404 page (`NotFound`).
 *
 * About/Skills/Experience/PortfolioPage (and the other content sections) are rendered on the server now, so
 * they are deliberately absent -- shipping them again in the client payload
 * would undo exactly what the conversion bought.
 */
export const CLIENT_NAMESPACES = [
  'Contact',
  'ContactForm',
  'Footer',
  'Hero',
  'Layout',
  'NotFound',
  'Sidebar',
];

// `load` defaults to the per-request cached loader (server callers). Client
// callers pass the uncached loadDictionary.
export async function getClientDictionary(locale, load = getDictionary) {
  const full = await load(locale);
  const slice = {};
  for (const ns of CLIENT_NAMESPACES) {
    if (full[ns] !== undefined) slice[ns] = full[ns];
  }
  return slice;
}
