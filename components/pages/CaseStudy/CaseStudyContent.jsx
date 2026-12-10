import SectionShell, { SUBSECTION_TITLE_CLASS } from "@/components/sections/shared/SectionShell";
import Card, { CARD_CTA_CLASS } from "@/components/sections/shared/Card";
import ItemText from "@/components/sections/shared/ItemText";
import CaseStudyCard, { FACT_LABEL, FACT_VALUE } from "@/components/sections/shared/CaseStudyCard";
import { caseStudyHref, localizedPath } from "@/lib/site";
import { caseStudySlides } from "@/lib/case-study-images";
import CaseStudyGallery from "./CaseStudyGallery";

const BODY_WIDTH = "max-w-4xl mx-auto";
const STACK_GAP = "space-y-4 xxs:space-y-5 xs:space-y-6 sm:space-y-7 md:space-y-8";

// One case-study page (app/[locale]/portfolio/[slug]): eyebrow + h1 (the study title) + tagline, the
// "at a glance" facts, each section as an h2 card of items, the credit, the source-code notice, then the
// two other studies (the same cards as on / and /portfolio) and a way back to this locale's /portfolio.
// `copy` is CaseStudies, `study` one of its items, `others` the Platform cards of the other two studies.
// A study with screenshots (lib/case-study-images.js + its locale `images`) opens with the gallery.
export default function CaseStudyContent({ copy, study, others, cardCta, locale }) {
  const slides = caseStudySlides(study.slug, study.images);
  return (
    <SectionShell
      id="case-study"
      title={study.title}
      headingLevel="h1"
      eyebrow={copy.eyebrow}
      intro={study.tagline.text}
      accent
      pattern={{ angle: 120, color: "accent", gap: 50 }}
    >
      <div className={`${BODY_WIDTH} ${STACK_GAP}`}>
        {slides.length ? <CaseStudyGallery images={slides} labels={copy.gallery} /> : null}

        <Card title={copy.factsTitle} headingLevel="h2">
          <dl className="grid sm:grid-cols-2 gap-3 xxs:gap-4">
            {study.facts.map((fact) => (
              <div key={fact.id}>
                <dt className={FACT_LABEL}>{fact.label}</dt>
                <dd className={FACT_VALUE}>{fact.text}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {study.sections.map((section) => (
          <Card key={section.id} title={section.title} headingLevel="h2">
            <div className="space-y-3 xxs:space-y-4">
              {section.items.map((item) => (
                <div key={item.id}>
                  <ItemText item={item} />
                </div>
              ))}
            </div>
          </Card>
        ))}

        {study.credit ? (
          <Card>
            <ItemText item={{ lead: `${study.credit.label}:`, text: study.credit.text }} />
          </Card>
        ) : null}

        <p className="text-center text-[color:var(--color-main2)] text-[0.8rem] xxs:text-[0.85rem] sm:text-[0.9rem] leading-relaxed">
          {copy.sourceNotice.text}
        </p>
      </div>

      <div className="mt-12 xxs:mt-14 sm:mt-16 md:mt-20">
        <h2 className={SUBSECTION_TITLE_CLASS}>
          {copy.othersTitle}
        </h2>
        {/* Two columns only from xl: beside the desktop sidebar a narrower column wraps the card link. */}
        <div className="grid xl:grid-cols-2 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
          {others.map((card, i) => (
            <CaseStudyCard
              key={card.id}
              card={card}
              href={caseStudyHref(locale, card.slug)}
              headingId={`other-study-title-${card.slug}`}
              cta={cardCta}
              delay={i * 0.1}
            />
          ))}
        </div>
        <div className="text-center mt-8 xxs:mt-10 xs:mt-12">
          <a href={localizedPath(locale, "/portfolio")} className={CARD_CTA_CLASS}>
            {copy.backLabel}
          </a>
        </div>
      </div>
    </SectionShell>
  );
}
