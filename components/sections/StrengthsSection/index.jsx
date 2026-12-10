import { CheckCircle2 } from "lucide-react";
import SectionShell from "../shared/SectionShell";
import Card from "../shared/Card";
import ItemText from "../shared/ItemText";

// Strengths are a scannable summary: titles only (repetition round 2026-11-23). Their substance is shown where
// it belongs -- About, Leadership, Approach and the AI section (profile Appendix C). A strength that still
// carries a text renders as a card, so the section keeps working if a paragraph is added back to the profile.
export default function StrengthsSection({ copy }) {
  const titlesOnly = copy.items.every((s) => !s.text);
  return (
    <SectionShell id="strengths" title={copy.title} pattern={{ angle: 30, color: "primary", gap: 30 }}>
      {titlesOnly ? (
        <ul role="list" className="glass rounded-2xl p-4 xxs:p-5 xs:p-6 sm:p-7 max-w-4xl mx-auto grid md:grid-cols-2 gap-3 xxs:gap-4 animate-slide-up">
          {copy.items.map((strength) => (
            <li key={strength.id} className="flex items-start gap-3">
              <CheckCircle2 aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[color:var(--color-primary-text)]" />
              <span className="font-semibold text-[color:var(--color-main1)] text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] leading-relaxed">
                {strength.title}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
          {copy.items.map((strength, i) => (
            <Card key={strength.id} title={strength.title} delay={(i % 2) * 0.1}>
              <ItemText item={{ text: strength.text }} />
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 xxs:mt-10 xs:mt-12 animate-slide-up">
        <h3 className="text-center text-[1rem] xxs:text-[1.1rem] xs:text-[1.15rem] sm:text-[1.2rem] md:text-[1.25rem] font-semibold text-gradient-primary mb-4 xxs:mb-5">
          {copy.growth.title}
        </h3>
        <ul role="list" className="glass rounded-2xl p-4 xxs:p-5 xs:p-6 sm:p-7 space-y-3 xxs:space-y-4 max-w-4xl mx-auto">
          {copy.growth.items.map((item) => (
            <li key={item.id}>
              <ItemText item={item} />
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
