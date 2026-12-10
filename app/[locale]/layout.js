import React from "react";
import { notFound } from "next/navigation";
import DocumentShell from "@/components/DocumentShell";
import { getDictionary } from "@/lib/dictionaries";
import { SITE_URL, AUTHOR, JOB_TITLE, OG_IMAGE, defaultLocale, locales, isRtl, localizedPath, languageAlternates, ogLocale, displayName } from "@/lib/site";

// Keywords: the title parts (ID-2), core + UI/state skills (SK-1, SK-2) and the
// domain labels (SK-8.x) of the unified profile.
const KEYWORDS = [
  "Frontend Team Lead", "Senior Frontend Engineer", "Technical Leadership",
  "React", "TypeScript", "JavaScript", "HTML", "CSS",
  "Material UI", "TanStack React Query", "Zustand", "Formik", "Yup",
  "IoT & asset monitoring", "Fleet management & dispatch", "Building management systems (IBMS)",
  "Environmental monitoring", "Dashboards & reports", "Asset & device management", "Tenant administration",
];

// Not exported: a file may export `metadata` or `generateMetadata`, never both.
// This is the shared base that generateMetadata specialises per locale
// (title, description and og/twitter copy are filled in there).
const metadata = {
  metadataBase: new URL(SITE_URL),
  authors: [{ name: AUTHOR }],
  keywords: KEYWORDS,
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
  },
  alternates: {
    canonical: "/",
    languages: languageAlternates("/"),
  },
  openGraph: {
    type: "website",
    siteName: displayName(defaultLocale),
    // Each language lives at its own URL (linked by hreflang), so no og:locale:alternate.
    locale: ogLocale(defaultLocale),
    url: "/",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: `${displayName(defaultLocale)} - ${JOB_TITLE}` }],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE],
  },
  referrer: "strict-origin-when-cross-origin",
  themeColor: "#3b82f6",
  colorScheme: "dark light",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const path = localizedPath(params.locale);
  const d = await getDictionary(params.locale);
  const name = displayName(params.locale);
  // Search metadata (final review 2026-11-19): name + the short home search title (ID-0.M1) and the home
  // search description (ID-0.M2), sized for result pages. The page keeps the full headline and title list;
  // the full job title (JOB_TITLE) stays in the Person JSON-LD and the share-image alt text.
  const title = `${name} | ${d.Hero.metaTitle.text}`;
  const description = d.Hero.metaDescription.text;
  return {
    ...metadata,
    title,
    description,
    alternates: {
      canonical: path,
      languages: languageAlternates("/"),
    },
    openGraph: {
      ...metadata.openGraph,
      siteName: name,
      url: path,
      locale: ogLocale(params.locale),
      title,
      description,
      images: [{ ...metadata.openGraph.images[0], alt: `${name} - ${JOB_TITLE}` }],
    },
    twitter: { ...metadata.twitter, title, description },
  };
}

export default function LocaleLayout({ children, params }) {
  // [locale] is a single-segment dynamic param, so it matches ANY first segment.
  // Silently falling back to the default locale here is what turned every path
  // that skipped the middleware rewrite -- /api, /anything.html, /random.xml --
  // into a 200 English home page, i.e. a soft-404. Rejecting the unknown locale
  // makes the invariant structural: it holds even if the matcher regex is wrong.
  if (!locales.includes(params?.locale)) notFound();

  return <DocumentShell locale={params.locale}>{children}</DocumentShell>;
}
