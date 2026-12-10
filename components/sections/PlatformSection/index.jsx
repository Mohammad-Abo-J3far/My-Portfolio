import SectionShell, { INTRO_TEXT_CLASS } from "../shared/SectionShell";
import CaseStudyCard from "../shared/CaseStudyCard";
import { caseStudyHref } from "@/lib/site";

// Core platform engineering (PE-1..3) and the three case-study cards (CS-1..3), each linking to its page.
export default function PlatformSection({ copy, locale }) {
  return (
    <SectionShell id="platform" title={copy.title} accent pattern={{ angle: -30, color: "primary", gap: 35 }}>
      <div className="max-w-4xl mx-auto space-y-4 xxs:space-y-5 xs:space-y-6 mb-8 xxs:mb-10 xs:mb-12 animate-slide-up">
        {copy.intro.map((p) => (
          <p key={p.id} className={INTRO_TEXT_CLASS}>{p.text}</p>
        ))}
      </div>
      {/* Three columns only from xxl (1536px): beside the desktop sidebar an lg/xl column is 178-276px wide,
          where the card's link wraps onto 2-4 lines. Below xxl the cards stack at full width. */}
      <div className="grid xxl:grid-cols-3 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
        {copy.cards.map((card, i) => (
          <CaseStudyCard
            key={card.id}
            card={card}
            href={caseStudyHref(locale, card.slug)}
            headingId={`platform-study-title-${card.slug}`}
            cta={copy.cardCta}
            delay={i * 0.1}
          />
        ))}
      </div>
    </SectionShell>
  );
}
