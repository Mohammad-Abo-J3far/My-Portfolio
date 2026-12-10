import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Layout from "@/components/Layout";
import React from "react";
import I18nProvider from "@/lib/i18n-context";
import LocaleNotFound from "@/components/pages/NotFound/LocaleNotFound";
import { getClientDictionary } from "@/lib/dictionaries";
import { inter, cairo } from "@/lib/fonts";
import { SITE_URL, AUTHOR, AUTHOR_AR, JOB_TITLE, PHONE_E164, locales, defaultLocale, isRtl, displayName } from "@/lib/site";

const PROFILE_PHOTO = `${SITE_URL}/img/MYF2.avif`;

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: AUTHOR,
  alternateName: AUTHOR_AR,
  url: `${SITE_URL}/`,
  image: { "@type": "ImageObject", url: PROFILE_PHOTO, width: 765, height: 746 },
  jobTitle: JOB_TITLE,
  address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "Syria" },
  email: "mohammadalmwry@gmail.com",
  telephone: PHONE_E164,
  sameAs: [
    "https://www.facebook.com/profile.php?id=61557351968406",
    "https://www.linkedin.com/in/mohammad-amwry-2b65a0261",
  ],
  // The technical-skill groups of the unified profile (English), verbatim and in profile order:
  // SK-1, SK-2, SK-3, SK-4, SK-9 (3D), SK-10 (data grids), SK-5, SK-11 (web), SK-6. SK-7 (practices) and
  // SK-8 (domains) are not technologies and stay out. Keep in step with SKILLS in scripts/verify-site.mjs.
  knowsAbout: [
    "React", "TypeScript", "JavaScript", "HTML", "CSS",
    "Material UI", "TanStack React Query", "Zustand", "Formik", "Yup", "framer-motion",
    "REST APIs", "Axios and interceptors", "multipart / FormData", "WebSockets", "Socket.IO",
    "multi-tenant architecture", "namespace-aware requests",
    "Google Maps JavaScript API", "@react-google-maps/api", "MarkerClusterer", "encoded polylines",
    "Highcharts", "react-grid-layout",
    "three.js", "React Three Fiber", "drei", "custom BufferGeometry", "WebGL",
    "MUI X Data Grid Pro",
    "React Router", "white-label routing", "role-based UI", "permission-based UI",
    "Next.js", "Tailwind CSS", "internationalization with right-to-left (Arabic) layouts", "SEO and structured data",
    "Vite", "Vitest", "Playwright", "ESLint", "Prettier", "Sentry", "patch-package", "Git",
  ],
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: displayName(defaultLocale),
  url: `${SITE_URL}/`,
  inLanguage: locales,
  publisher: { "@type": "Person", name: AUTHOR },
};

/**
 * The whole document shell: <html>, <head> and <body>, plus the i18n provider
 * and the visual site chrome.
 *
 * It lives here rather than in a layout because two entry points need it:
 * `app/[locale]/layout.js` (every real page) and `app/not-found.js` (the
 * framework's `/_not-found` route, which renders above the [locale] segment and
 * so cannot inherit that layout). `app/layout.js` is a pass-through precisely so
 * that <html lang/dir> can still be driven by the [locale] route param.
 *
 * `notFound` (opt-in, `app/not-found.js` only): that route gets no params, so
 * the chrome goes through `LocaleNotFound`, which localizes it from the URL --
 * an /ar/* 404 then speaks Arabic. The payload still carries one dictionary.
 */
export default async function DocumentShell({
  locale = defaultLocale,
  children,
  structuredData = true,
  notFound = false,
}) {
  const lang = locales.includes(locale) ? locale : defaultLocale;
  const isAr = isRtl(lang);
  // Loaded here, on the server, from the route's own locale -- the client
  // provider below is a pure consumer, so no module-level i18n state is mutated
  // during render and only this locale's strings reach the browser.
  const dictionary = await getClientDictionary(lang);
  const content = (
    <>
      {children}
      <SpeedInsights />
    </>
  );

  return (
    <html
      suppressHydrationWarning
      lang={lang}
      dir={isAr ? "rtl" : "ltr"}
      className={`${inter.variable} ${cairo.variable}`}
    >
      <head>
        {/* No-flash theme: default dark; .light-theme means the user chose light */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('theme');var d=document.documentElement;if(t==='light'){d.classList.add('light-theme');}else{d.classList.remove('light-theme');}}catch(e){}})();",
          }}
        />
        {structuredData ? (
          <>
            <script type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
            <script type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
          </>
        ) : null}
      </head>
      <body className="unicode-isolate antialiased">
        {notFound ? (
          <LocaleNotFound locale={lang} dictionary={dictionary}>
            {content}
          </LocaleNotFound>
        ) : (
          <I18nProvider locale={lang} dictionary={dictionary}>
            <Layout isRTL={isAr}>{content}</Layout>
          </I18nProvider>
        )}
        <Analytics />
      </body>
    </html>
  );
}
