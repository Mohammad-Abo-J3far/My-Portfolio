import { twMerge } from "tailwind-merge";

const MAX_WIDTH = { "6xl": "max-w-6xl", "7xl": "max-w-7xl" };

// Lead-paragraph type scale: the section intro below, and multi-paragraph intros a section renders itself.
export const INTRO_TEXT_CLASS =
  "text-[color:var(--color-main1)] leading-relaxed text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] lg:text-[1.15rem]";

// Heading of a block inside a section (below the section title): the "Core platform engineering" block on
// /portfolio and "Other case studies" on a case-study page.
export const SUBSECTION_TITLE_CLASS =
  "text-center text-[1.4rem] xxs:text-[1.5rem] xs:text-[1.65rem] sm:text-[1.8rem] md:text-[2rem] font-bold text-gradient-primary mb-6 xxs:mb-8";

// Section frame shared by every home/portfolio section: padding scale, faint
// repeating-gradient background, centred gradient heading + divider, optional intro.
// `eyebrow` (opt-in) is a small label above the heading (the case-study pages' "Case study").
export default function SectionShell({
  id,
  title,
  intro,
  pattern,
  accent = false,
  maxWidth = "6xl",
  headingLevel = "h2",
  eyebrow,
  children,
}) {
  const Heading = headingLevel;
  const color = `var(--color-${pattern.color})`;
  const backgroundImage = `repeating-linear-gradient(${pattern.angle}deg, ${color} 0, ${color} 1px, transparent 1px, transparent ${pattern.gap}px)`;

  return (
    <section id={id} className={twMerge("w-full px-4 xxs:px-6 xs:px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 min-h-screen py-8 xxs:py-10 xs:py-12 sm:py-16 md:py-20 lg:py-24 relative")}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full" style={{ backgroundImage }} />
      </div>

      <div className={twMerge(MAX_WIDTH[maxWidth] ?? MAX_WIDTH["6xl"], "mx-auto relative z-10")}>
        <div className="text-center mb-8 xxs:mb-10 xs:mb-12 sm:mb-14 md:mb-16 animate-fade-in">
          {eyebrow ? (
            <p className="text-[color:var(--color-primary-text)] font-semibold uppercase tracking-wider rtl:tracking-normal text-[0.8rem] xxs:text-[0.85rem] sm:text-[0.9rem] mb-2 xxs:mb-3">
              {eyebrow}
            </p>
          ) : null}
          <Heading className={twMerge("text-[1.75rem] xxs:text-[2rem] xs:text-[2.25rem] sm:text-[2.5rem] md:text-[2.75rem] lg:text-[3rem] xl:text-[3.5rem] font-bold mb-3 xxs:mb-4 xs:mb-4 sm:mb-5", accent ? "text-gradient-accent" : "text-gradient-primary")}>
            {title}
          </Heading>
          <div className={twMerge("w-16 xxs:w-20 xs:w-24 sm:w-28 h-1 mx-auto mb-4 xxs:mb-5 xs:mb-6", accent ? "bg-gradient-accent" : "bg-gradient-primary")}></div>
          {intro ? (
            <p className={`${INTRO_TEXT_CLASS} max-w-3xl mx-auto`}>{intro}</p>
          ) : null}
        </div>

        {children}
      </div>
    </section>
  );
}
