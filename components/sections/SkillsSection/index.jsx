import SectionShell from "../shared/SectionShell";
import Card from "../shared/Card";
import ItemText from "../shared/ItemText";

export default function SkillsSection({ copy }) {
  return (
    <SectionShell id="skills" title={copy.title} accent pattern={{ angle: -45, color: "accent", gap: 30 }}>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
        {copy.groups.map((group, i) => (
          <Card key={group.id} title={group.title} delay={(i % 3) * 0.1}>
            <ItemText item={{ list: group.list }} />
          </Card>
        ))}
      </div>

      <div className="mt-8 xxs:mt-10 xs:mt-12 sm:mt-14">
        <h3 className="text-center text-[1.25rem] xxs:text-[1.4rem] xs:text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] font-bold text-gradient-accent mb-3 xxs:mb-4">
          {copy.domains.title}
        </h3>
        <p className="text-center text-[color:var(--color-main1)] leading-relaxed text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] sm:text-[1.05rem] max-w-3xl mx-auto mb-6 xxs:mb-8">
          {copy.domains.intro}
        </p>
        <div className="grid md:grid-cols-2 gap-4 xxs:gap-5 xs:gap-6">
          {copy.domains.items.map((item, i) => (
            <Card key={item.id} title={item.title} headingLevel="h4" delay={(i % 2) * 0.1}>
              <ItemText item={{ text: item.text }} />
            </Card>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
