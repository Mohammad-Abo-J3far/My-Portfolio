import { twMerge } from "tailwind-merge";
import Card from "@/components/sections/shared/Card";
import ItemText from "@/components/sections/shared/ItemText";
import CaseStudyCard from "@/components/sections/shared/CaseStudyCard";
import { SUBSECTION_TITLE_CLASS } from "@/components/sections/shared/SectionShell";
import { PROJECT_ANCHORS, caseStudyHref, homeSectionHref, localeBase } from "@/lib/site";

// `platform` is the Platform copy: its title and the three case-study cards, shown above the projects.
export default function PortfolioContent({ copy, platform, cta, locale }) {
  const base = localeBase(locale);

  return (
    <section id="portfolio" className={twMerge("w-full px-4 xxs:px-6 xs:px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 min-h-screen py-8 xxs:py-10 xs:py-12 sm:py-16 md:py-20 lg:py-24 relative")}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full bg-[image:repeating-linear-gradient(120deg,_var(--color-accent)_0,_var(--color-accent)_1px,_transparent_1px,_transparent_50px)]" />
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="text-center mb-8 xxs:mb-10 xs:mb-12 sm:mb-14 md:mb-16 animate-fade-in">
          <h1 className="text-[1.75rem] xxs:text-[2rem] xs:text-[2.25rem] sm:text-[2.5rem] md:text-[2.75rem] lg:text-[3rem] xl:text-[3.5rem] xxl:text-[4rem] font-bold text-gradient-accent mb-3 xxs:mb-4 xs:mb-4 sm:mb-5">
            {copy.title}
          </h1>
          <div className="w-16 xxs:w-20 xs:w-24 sm:w-28 h-1 bg-gradient-accent mx-auto mb-4 xxs:mb-5 xs:mb-6"></div>
        </header>

        <div className="mb-8 xxs:mb-10 xs:mb-12 sm:mb-14 md:mb-16">
          <h2 className={SUBSECTION_TITLE_CLASS}>{platform.title}</h2>
          {/* Same grid as the home Platform section: three columns only from xxl (1536px). */}
          <div className="grid xxl:grid-cols-3 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
            {platform.cards.map((card, i) => (
              <CaseStudyCard
                key={card.id}
                card={card}
                href={caseStudyHref(locale, card.slug)}
                headingId={`portfolio-study-title-${card.slug}`}
                cta={platform.cardCta}
                delay={i * 0.1}
              />
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8 mb-8 xxs:mb-10 xs:mb-12">
          {copy.projects.map((project, index) => (
            <article key={project.id} id={PROJECT_ANCHORS[project.id]} className="scroll-mt-24">
              <Card title={project.title} headingLevel="h2" delay={(index % 2) * 0.1} className="h-full">
                <ul role="list" className="space-y-3 xxs:space-y-4">
                  {project.items.map((item) => (
                    <li key={item.id}>
                      <ItemText item={item} />
                    </li>
                  ))}
                </ul>
              </Card>
            </article>
          ))}
        </div>

        <div className="text-center animate-fade-in">
          <div className="flex flex-col sm:flex-row gap-3 xxs:gap-4 justify-center">
            <a
              href={homeSectionHref(base, "contact")}
              className="bg-gradient-primary text-white px-6 xxs:px-7 xs:px-8 py-3 xxs:py-3.5 sm:py-4 rounded-xl font-semibold hover-lift hover-glow transition-all duration-300 shadow-custom-lg text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem]"
            >
              {cta.connect}
            </a>
            <a
              href={base || "/"}
              className="glass border border-[color:var(--color-harsh-border)] text-[color:var(--color-main1)] px-6 xxs:px-7 xs:px-8 py-3 xxs:py-3.5 sm:py-4 rounded-xl font-semibold hover-lift transition-all duration-300 text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem]"
            >
              {cta.home}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
