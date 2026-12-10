import { getDictionary } from "@/lib/dictionaries";
import { SITE_URL, SECTION_IDS, localizedPath, displayName } from "@/lib/site";
import HomeSection from "@/components/sections/HomeSection";
import AboutSection from "@/components/sections/AboutSection";
import LeadershipSection from "@/components/sections/LeadershipSection";
import SkillsSection from "@/components/sections/SkillsSection";
import ApproachSection from "@/components/sections/ApproachSection";
import AISection from "@/components/sections/AISection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import StrengthsSection from "@/components/sections/StrengthsSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import PlatformSection from "@/components/sections/PlatformSection";
import ContactBlock from "@/components/Contact/ContactBlock";

// Server Component: the nine content sections take their strings as a
// prop from the locale dictionary. Page-level metadata is set in
// app/[locale]/layout.js.

export default async function Home({ params }) {
  const d = await getDictionary(params.locale);

  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${d.Sidebar.home} | ${displayName(params.locale)}`,
    url: `${SITE_URL}${localizedPath(params.locale)}`,
    inLanguage: params.locale,
    hasPart: SECTION_IDS.filter((id) => id !== "home").map((id) => ({
      "@type": "WebPageElement",
      name: d.Sidebar[id],
      cssSelector: `#${id}`,
    })),
  };

  return (
    <>
      <HomeSection />
      <AboutSection copy={d.About} />
      <ExperienceSection copy={d.Experience} />
      <PlatformSection copy={d.Platform} locale={params.locale} />
      <ProjectsSection copy={d.Projects} locale={params.locale} />
      <LeadershipSection copy={d.Leadership} />
      <ApproachSection copy={d.Approach} />
      <AISection copy={d.AI} />
      <SkillsSection copy={d.Skills} />
      <StrengthsSection copy={d.Strengths} />
      <ContactBlock headingLevel="h2" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
    </>
  );
}
