import SectionShell from "../shared/SectionShell";
import Card from "../shared/Card";
import ItemText from "../shared/ItemText";

export default function ExperienceSection({ copy }) {
  return (
    <SectionShell id="experience" title={copy.title} pattern={{ angle: 135, color: "warning", gap: 35 }}>
      <div className="grid lg:grid-cols-2 gap-6 xxs:gap-7 xs:gap-8 sm:gap-10">
        {copy.jobs.map((job, i) => (
          <Card key={job.id} title={job.company} delay={i * 0.1} className="sm:p-7 md:p-8">
            <p className="text-[color:var(--color-main2)] text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] mb-1">
              {[job.location, job.dates].filter(Boolean).join(" · ")}
            </p>
            <p className="font-semibold text-[color:var(--color-primary-text)] text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] mb-3 xxs:mb-4">{job.role.text}</p>
            <ul role="list" className="space-y-3 xxs:space-y-4">
              {job.items.map((item) => (
                <li key={item.id}>
                  <ItemText item={item} />
                </li>
              ))}
            </ul>
          </Card>
        ))}
        {/* Education, then languages (CA-6, opt-in: rendered when the dictionary has it), as list cards. */}
        {[copy.education, copy.languages].filter(Boolean).map((block, i) => (
          <Card key={block.id} title={block.title} delay={(copy.jobs.length + i) * 0.1} className="sm:p-7 md:p-8">
            <ul role="list" className="space-y-3 xxs:space-y-4">
              {block.items.map((item) => (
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
