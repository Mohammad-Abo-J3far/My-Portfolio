import { twMerge } from "tailwind-merge";

// The bordered glass link at the foot of a linking card (project cards, case-study cards).
export const CARD_CTA_CLASS =
  "inline-block glass border border-[color:var(--color-harsh-border)] text-[color:var(--color-main1)] px-6 xxs:px-7 xs:px-8 py-3 xxs:py-3.5 rounded-xl font-semibold hover-lift transition-all duration-300 text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem]";

// Glass card with an optional gradient heading (h3 by default). `headingId` (opt-in) puts an id on the
// heading so a control inside the card can reference it (e.g. aria-describedby).
export default function Card({ title, headingLevel = "h3", headingId, className, delay, children }) {
  const Heading = headingLevel;
  return (
    <div
      className={twMerge("glass rounded-2xl p-4 xxs:p-5 xs:p-6 sm:p-7 hover-lift hover-glow animate-slide-up", className)}
      style={delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {title ? (
        <Heading id={headingId} className="text-[1rem] xxs:text-[1.1rem] xs:text-[1.15rem] sm:text-[1.2rem] md:text-[1.25rem] font-semibold text-gradient-primary mb-3 xxs:mb-4">
          {title}
        </Heading>
      ) : null}
      {children}
    </div>
  );
}
