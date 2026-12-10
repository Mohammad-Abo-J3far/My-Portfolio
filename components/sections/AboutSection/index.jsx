import SectionShell from "../shared/SectionShell";

const PARAGRAPH = "text-[color:var(--color-main1)] leading-relaxed text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] lg:text-[1.15rem]";

// About: the profile's AB-* paragraphs in one reading column. The target roles (ID-6) and what I want to do
// in them (SU-4) live in Contact only (repetition round 2026-11-23).
export default function AboutSection({ copy }) {
  return (
    <SectionShell id="about" title={copy.title} pattern={{ angle: 45, color: "primary", gap: 40 }}>
      <div className="max-w-4xl mx-auto animate-slide-up space-y-4 xxs:space-y-5 xs:space-y-6">
        {copy.paragraphs.map((p) => (
          <p key={p.id} className={PARAGRAPH}>{p.text}</p>
        ))}
      </div>
    </SectionShell>
  );
}
