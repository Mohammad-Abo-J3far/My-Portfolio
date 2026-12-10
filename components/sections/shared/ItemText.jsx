import { twMerge } from "tailwind-merge";

const TEXT = "text-[color:var(--color-main1)] text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem]";

// Renders a content Item { lead?, text, list?, ordered? }: the text as a paragraph (opened by the
// `lead` in bold when present, as in the case studies) and, when present, the list under it
// (numbered when `ordered`).
export default function ItemText({ item, listClassName }) {
  const ordered = Boolean(item.ordered);
  const List = ordered ? "ol" : "ul";
  return (
    <>
      {item.text ? (
        <p className={twMerge(TEXT, "leading-relaxed")}>
          {item.lead ? <><strong className="font-semibold">{item.lead}</strong>{" "}</> : null}
          {item.text}
        </p>
      ) : null}
      {item.list?.length ? (
        <List role="list" className={twMerge("space-y-2 xxs:space-y-3", item.text ? "mt-2 xxs:mt-3" : "", TEXT, listClassName)}>
          {item.list.map((entry, i) => (
            <li key={entry} className="flex items-start gap-2">
              {ordered ? (
                <span aria-hidden="true" className="flex-shrink-0 min-w-[1.25rem] font-semibold text-[color:var(--color-primary-text)]">{i + 1}.</span>
              ) : (
                <span aria-hidden="true" className="w-2 h-2 bg-[color:var(--color-primary)] rounded-full mt-2 flex-shrink-0"></span>
              )}
              <span>{entry}</span>
            </li>
          ))}
        </List>
      ) : null}
    </>
  );
}
