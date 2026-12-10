import Card, { CARD_CTA_CLASS } from "./Card";
import ItemText from "./ItemText";

// Label/value type scale of a facts <dl> (the cards here, the "at a glance" block on a case-study page).
export const FACT_LABEL = "text-[color:var(--color-main2)] text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] font-semibold";
export const FACT_VALUE = "text-[color:var(--color-main1)] text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] leading-relaxed";

// A case-study card (home Platform section, /portfolio): the study's short title as the heading, its
// tagline, the key facts as a label/value list and a link to the study's page at the foot of the card.
// `headingId` must be unique on the page: the link is described by the heading (several cards share one
// link text). `href` comes from caseStudyHref() in lib/site.js so the link stays in the page's locale.
export default function CaseStudyCard({ card, href, headingId, cta, delay }) {
  return (
    <Card title={card.title} headingId={headingId} delay={delay} className="flex flex-col">
      <div className="flex-grow">
        <ItemText item={card.tagline} />
        {card.items?.length ? (
          <dl className="mt-3 xxs:mt-4 space-y-2 xxs:space-y-3">
            {card.items.map((fact) => (
              <div key={fact.id}>
                <dt className={FACT_LABEL}>{fact.label}</dt>
                <dd className={FACT_VALUE}>{fact.text}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <div className="mt-4 xxs:mt-5">
        <a href={href} aria-describedby={headingId} className={CARD_CTA_CLASS}>
          {cta}
        </a>
      </div>
    </Card>
  );
}
