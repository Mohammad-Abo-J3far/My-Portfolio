import { notFound } from "next/navigation";
import CaseStudyContent from "@/components/pages/CaseStudy/CaseStudyContent";
import { getDictionary } from "@/lib/dictionaries";
import {
  SITE_URL, OG_IMAGE, CASE_STUDY_SLUGS, displayName, localeBase, localizedPath, languageAlternates, ogLocale,
} from "@/lib/site";

// Only the slugs in CASE_STUDY_SLUGS exist: any other slug is a real 404 (not a page rendered on demand).
export const dynamicParams = false;

// Runs once per locale from app/[locale]/layout.js's generateStaticParams, so the route is built for
// every locale x slug.
export function generateStaticParams() {
  return Object.values(CASE_STUDY_SLUGS).map((slug) => ({ slug }));
}

// The study for a slug, from the locale's CaseStudies; null for an unknown slug.
function studyOf(d, slug) {
  return d.CaseStudies.items.find((s) => s.slug === slug) ?? null;
}

// Search metadata: the study's short metaTitle (CS-n.M1) and metaDescription (CS-n.M2), written for
// result-page length; the page itself keeps the full title (h1) and tagline. Same shape as /portfolio and /contact.
export async function generateMetadata({ params }) {
  const d = await getDictionary(params.locale);
  const study = studyOf(d, params.slug);
  if (!study) notFound();
  const description = study.metaDescription.text;
  const title = `${study.metaTitle.text} | ${displayName(params.locale)}`;
  const route = `/portfolio/${params.slug}`;
  const path = localizedPath(params.locale, route);

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: languageAlternates(route),
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: displayName(params.locale),
      title,
      description,
      locale: ogLocale(params.locale),
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function CaseStudyPage({ params }) {
  const d = await getDictionary(params.locale);
  const study = studyOf(d, params.slug);
  if (!study) notFound();
  const prefix = `${SITE_URL}${localeBase(params.locale)}`;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: d.Sidebar.home, item: `${SITE_URL}${localizedPath(params.locale)}` },
      { "@type": "ListItem", position: 2, name: d.PortfolioPage.title, item: `${prefix}/portfolio` },
      { "@type": "ListItem", position: 3, name: study.title, item: `${prefix}/portfolio/${study.slug}` },
    ],
  };

  return (
    <>
      <CaseStudyContent
        copy={d.CaseStudies}
        study={study}
        others={d.Platform.cards.filter((card) => card.slug !== study.slug)}
        cardCta={d.Platform.cardCta}
        locale={params.locale}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
    </>
  );
}
