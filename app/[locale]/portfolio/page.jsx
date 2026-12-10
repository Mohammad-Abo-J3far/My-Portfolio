import PortfolioContent from "@/components/pages/Portfolio/PortfolioContent";
import { getDictionary } from "@/lib/dictionaries";
import {
  SITE_URL, OG_IMAGE, displayName, localeBase, localizedPath, languageAlternates, ogLocale,
} from "@/lib/site";

// Title, h1 and breadcrumb share one label (PortfolioPage.title); the description is the search
// description PR-0.M2 (the case studies + selected work). Both come from the dictionary.

export async function generateMetadata({ params }) {
  const d = await getDictionary(params.locale);
  const description = d.PortfolioPage.metaDescription.text;
  const title = `${d.PortfolioPage.title} | ${displayName(params.locale)}`;
  const path = localizedPath(params.locale, "/portfolio");

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: languageAlternates("/portfolio"),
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

export default async function PortfolioPage({ params }) {
  const d = await getDictionary(params.locale);
  const prefix = `${SITE_URL}${localeBase(params.locale)}`;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: d.Sidebar.home, item: `${SITE_URL}${localizedPath(params.locale)}` },
      { "@type": "ListItem", position: 2, name: d.PortfolioPage.title, item: `${prefix}/portfolio` },
    ],
  };

  return (
    <>
      <PortfolioContent
        copy={d.PortfolioPage}
        platform={d.Platform}
        cta={{ connect: d.Contact.let_connect, home: d.Sidebar.home }}
        locale={params.locale}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
    </>
  );
}
