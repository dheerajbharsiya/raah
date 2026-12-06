"use client";

import { useCallback, useEffect, useState } from "react";

/** A set of ticked keys, saved in this browser only (no server, no login). */
export function useChecked(storageKey: string) {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setChecked(new Set(arr.filter((x) => typeof x === "string")));
      }
    } catch {
      /* storage blocked: the page still works, ticks just will not persist */
    }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify([...checked]));
    } catch {
      /* ignore */
    }
  }, [checked, ready, storageKey]);

  const toggle = useCallback((key: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  return { checked, toggle, ready };
}
