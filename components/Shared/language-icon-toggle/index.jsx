"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n-context";
import { resolveLocale, swapLocale, locales, defaultLocale } from "@/lib/site";
import { useIsNotFound } from "@/components/pages/NotFound/NotFoundContext";
import { Languages } from "lucide-react";

// The URL is now the single source of truth for language: `/` is English and
// `/ar` is Arabic, and <html lang/dir> is rendered from the route on the server.
// So this toggle links between the two prefixes instead of writing
// localStorage -- the old behaviour would have overwritten the route's locale on
// hydration and shown English content at an /ar URL.
const LanguageToggle = () => {
  const { t } = useTranslation();
  // swapLocale expects the external path form; resolveLocale normalizes
  // usePathname()'s internal /en segment before it gets there. resolveLocale
  // already computed the locale, so it is consumed directly here.
  const { pathname, locale, base } = resolveLocale(usePathname());
  // Only two locales exist, so "the other one" is unambiguous.
  const otherLocale = locales.find((l) => l !== locale) ?? defaultLocale;
  const label = otherLocale.charAt(0).toUpperCase() + otherLocale.slice(1);
  // On a 404 the other locale's version of the path is missing too (and would
  // be prefetched as a second 404), so the toggle leads to that locale's home.
  const href = swapLocale(useIsNotFound() ? base || "/" : pathname);

  return (
    <Link
      href={href}
      hrefLang={otherLocale}
      aria-label={t("Layout.toggleLanguage")}
      className="relative group flex flex-row h-10 px-3 py-2 gap-2 rounded-[0.5rem] border border-[color:var(--color-border-hover)] hover:bg-[color:var(--color-border-hover)] transition-all duration-300"
    >
      <Languages className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12 text-[color:var(--color-icon-nor)]" />
      <span className="text-[1rem] font-[600] transition-transform duration-300 group-hover:rotate-12 text-[color:var(--color-icon-nor)]">
        {label}
      </span>
    </Link>
  );
};

export default LanguageToggle;
