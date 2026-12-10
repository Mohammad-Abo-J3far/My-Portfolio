import SectionShell from "../shared/SectionShell";
import Card, { CARD_CTA_CLASS } from "../shared/Card";
import ItemText from "../shared/ItemText";
import { PROJECT_ANCHORS, localeBase } from "@/lib/site";

export default function ProjectsSection({ copy, locale }) {
  const base = localeBase(locale);
  return (
    <SectionShell id="projects" title={copy.title} pattern={{ angle: 60, color: "accent", gap: 30 }}>
      <div className="grid lg:grid-cols-2 gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8">
        {copy.items.map((project, i) => {
          // Five identical "Read the full project" links: each one is described by its card title (unique per project).
          const titleId = `project-title-${PROJECT_ANCHORS[project.id]}`;
          return (
            <Card key={project.id} title={project.title} headingId={titleId} delay={(i % 2) * 0.1} className="flex flex-col">
              <ul role="list" className="space-y-3 xxs:space-y-4 flex-grow">
                {project.summary.map((item) => (
                  <li key={item.id}>
                    <ItemText item={item} />
                  </li>
                ))}
              </ul>
              <div className="mt-4 xxs:mt-5">
                <a
                  href={`${base}/portfolio#${PROJECT_ANCHORS[project.id]}`}
                  aria-describedby={titleId}
                  className={CARD_CTA_CLASS}
                >
                  {copy.cta}
                </a>
              </div>
            </Card>
          );
        })}
      </div>
    </SectionShell>
  );
}
