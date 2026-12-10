import SectionShell from "../shared/SectionShell";
import Card from "../shared/Card";
import ItemText from "../shared/ItemText";

export default function LeadershipSection({ copy }) {
  return (
    <SectionShell id="leadership" title={copy.title} intro={copy.intro.text} pattern={{ angle: 135, color: "primary", gap: 30 }}>
      <div className="grid lg:grid-cols-2 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
        {copy.groups.map((group, i) => (
          <Card key={group.id} title={group.title} delay={(i % 2) * 0.1}>
            <ul role="list" className="space-y-3 xxs:space-y-4">
              {group.items.map((item) => (
                <li key={item.id}>
                  <ItemText item={item} />
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <div className="mt-8 xxs:mt-10 xs:mt-12 animate-slide-up">
        <h3 className="text-center text-[1rem] xxs:text-[1.1rem] xs:text-[1.15rem] sm:text-[1.2rem] md:text-[1.25rem] font-semibold text-gradient-primary mb-4 xxs:mb-5">
          {copy.competencies.title}
        </h3>
        <ul role="list" className="flex flex-wrap justify-center gap-2 xxs:gap-3">
          {copy.competencies.list.map((c) => (
            <li key={c} className="glass rounded-full px-4 py-2 text-[color:var(--color-main1)] text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem]">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
