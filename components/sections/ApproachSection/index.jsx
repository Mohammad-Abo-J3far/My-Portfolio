import SectionShell from "../shared/SectionShell";
import Card from "../shared/Card";
import ItemText from "../shared/ItemText";

export default function ApproachSection({ copy }) {
  return (
    <SectionShell id="approach" title={copy.title} pattern={{ angle: 45, color: "warning", gap: 30 }}>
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
    </SectionShell>
  );
}
