"use client";

import { useEffect, useMemo, useState } from "react";
import type { Week } from "@/lib/types";
import { useChecked } from "./useChecked";

export default function Timeline({
  weeks,
  storageKey,
  applyWeek,
  months,
}: {
  weeks: Week[];
  storageKey: string;
  applyWeek: number;
  months: number;
}) {
  const { checked, toggle, ready } = useChecked(storageKey);

  const byMonth = useMemo(() => {
    const m = new Map<number, Week[]>();
    for (const w of weeks) m.set(w.month, [...(m.get(w.month) ?? []), w]);
    return [...m.entries()];
  }, [weeks]);

  const totalHours = useMemo(() => weeks.reduce((s, w) => s + w.items.reduce((a, i) => a + i.hours, 0), 0), [weeks]);
  const doneHours = useMemo(
    () => weeks.reduce((s, w) => s + w.items.filter((i) => checked.has(i.key)).reduce((a, i) => a + i.hours, 0), 0),
    [weeks, checked],
  );
  const pct = totalHours ? Math.round((doneHours / totalHours) * 100) : 0;

  const [open, setOpen] = useState<Set<number>>(() => new Set([1]));
  useEffect(() => {
    if (!ready) return;
    // Open the first month that still has unticked work.
    const firstUndone = byMonth.find(([, ws]) => ws.some((w) => w.items.some((i) => !checked.has(i.key))));
    setOpen(new Set([firstUndone ? firstUndone[0] : 1]));
    // Only on first load of saved ticks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div>
      <div className="no-print sticky top-0 z-10 -mx-4 mb-4 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur">
        <div className="mb-1 flex justify-between text-xs">
          <span className="font-semibold">{pct}% done</span>
          <span className="text-muted">
            {Math.round(doneHours)} of {Math.round(totalHours)} hours
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress">
          <div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="space-y-3">
        {byMonth.map(([m, ws]) => {
          const beyond = ws[0].beyondTarget && m > months;
          const monthHours = ws.reduce((s, w) => s + w.hours, 0);
          const monthDone = ws.reduce((s, w) => s + w.items.filter((i) => checked.has(i.key)).reduce((a, i) => a + i.hours, 0), 0);
          return (
            <details
              key={m}
              open={open.has(m)}
              onToggle={(e) => {
                const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                setOpen((prev) => {
                  const next = new Set(prev);
                  if (isOpen) next.add(m);
                  else next.delete(m);
                  return next;
                });
              }}
              className="rounded-2xl border border-line bg-surface"
            >
              <summary className="flex items-center justify-between gap-3 p-4">
                <span className="font-semibold">
                  Month {m}
                  {beyond && <span className="ml-2 rounded-full bg-soft px-2 py-0.5 text-xs font-medium text-warn">after your {months} months</span>}
                </span>
                <span className="text-xs text-muted">
                  {Math.round(monthDone)}/{Math.round(monthHours)}h
                </span>
              </summary>
              <div className="space-y-4 border-t border-line p-4">
                {ws.map((w) => (
                  <section key={w.index} aria-label={`Week ${w.index}`}>
                    <h4 className="mb-1 flex flex-wrap items-center gap-2 text-sm font-semibold">
                      Week {w.index}
                      <span className="font-normal text-muted">{w.hours}h</span>
                      {w.index === applyWeek && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-brand-ink">Start applying</span>
                      )}
                    </h4>
                    {w.milestone && <p className="mb-1 text-xs text-brand">{w.milestone}</p>}
                    <ul className="space-y-1">
                      {w.items.map((i) => (
                        <li key={i.key}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-soft">
                            <input
                              type="checkbox"
                              className="mt-1 h-4 w-4 accent-[rgb(var(--brand))]"
                              checked={checked.has(i.key)}
                              onChange={() => toggle(i.key)}
                            />
                            <span className="text-sm">
                              <span className={checked.has(i.key) ? "text-muted line-through" : "font-medium"}>{i.title}</span>
                              {i.isStart && !i.isBuffer && <span className="ml-2 rounded bg-soft px-1.5 py-0.5 text-[11px]">starts</span>}
                              {i.isEnd && !i.isBuffer && <span className="ml-2 rounded bg-soft px-1.5 py-0.5 text-[11px]">finish</span>}
                              <span className="block text-xs text-muted">
                                {i.hours}h: about {i.theory}h learning, {i.practice}h building
                                {!i.isBuffer && (
                                  <>
                                    {" · "}
                                    <a className="underline" href={`#skill-${i.skillId}`}>
                                      resources &amp; project
                                    </a>
                                  </>
                                )}
                              </span>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
