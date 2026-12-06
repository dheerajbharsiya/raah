"use client";

import { useChecked } from "./useChecked";

export default function Readiness({ items, storageKey }: { items: string[]; storageKey: string }) {
  const { checked, toggle } = useChecked(storageKey);
  const done = items.filter((_, i) => checked.has(String(i))).length;
  return (
    <div>
      <p className="mb-2 text-sm text-muted">
        {done} of {items.length} ticked. When most of these are true, you are ready to apply. Do not wait for all of them. These are our rules of thumb, not employer requirements.
      </p>
      <ul className="space-y-1">
        {items.map((t, i) => (
          <li key={t}>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-soft">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-[rgb(var(--brand))]"
                checked={checked.has(String(i))}
                onChange={() => toggle(String(i))}
              />
              <span className="text-sm">{t}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
