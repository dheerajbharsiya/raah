import { SOURCES } from "@/lib/content/market";

/** Small [n] links that point straight at the cited article. */
export default function Cites({ ids }: { ids?: string[] }) {
  if (!ids || ids.length === 0) return null;
  return (
    <sup className="ml-0.5 whitespace-nowrap">
      {ids.map((id, i) => {
        const idx = SOURCES.findIndex((s) => s.id === id);
        if (idx < 0) return null;
        const s = SOURCES[idx];
        return (
          <a
            key={id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            title={`${s.publisher}: ${s.title}`}
            className="underline"
          >
            [{idx + 1}]
            {i < ids.length - 1 ? "," : ""}
          </a>
        );
      })}
    </sup>
  );
}

export function SourceList() {
  return (
    <ol className="mt-2 space-y-1 text-xs text-muted">
      {SOURCES.map((s, i) => (
        <li key={s.id}>
          [{i + 1}] {s.publisher},{" "}
          <a className="underline" href={s.url} target="_blank" rel="noreferrer">
            {s.title}
          </a>
          {s.date ? `, ${s.date}` : ""}.
        </li>
      ))}
    </ol>
  );
}
