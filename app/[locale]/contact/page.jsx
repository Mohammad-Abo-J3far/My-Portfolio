import ContactBlock from "@/components/Contact/ContactBlock";
import { getDictionary } from "@/lib/dictionaries";
import {
  SITE_URL, OG_IMAGE, displayName, localeBase, localizedPath, languageAlternates, ogLocale,
} from "@/lib/site";

// Title, h1 and breadcrumb share one label (Contact.contact); the description is the contact search
// description (ID-6.M2, Contact.metaDescription), a result-page-length form of the ID-6 target-roles
// sentence shown on the page. Both come from the dictionary.
export async function generateMetadata({ params }) {
  const d = await getDictionary(params.locale);
  const description = d.Contact.metaDescription.text;
  const title = `${d.Contact.contact} | ${displayName(params.locale)}`;
  const path = localizedPath(params.locale, "/contact");

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: languageAlternates("/contact"),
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

export default async function ContactPage({ params }) {
  const d = await getDictionary(params.locale);
  const prefix = `${SITE_URL}${localeBase(params.locale)}`;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: d.Sidebar.home, item: `${SITE_URL}${localizedPath(params.locale)}` },
      { "@type": "ListItem", position: 2, name: d.Contact.contact, item: `${prefix}/contact` },
    ],
  };

  return (
    <>
      <ContactBlock headingLevel="h1" />
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
    </>
  );
}
