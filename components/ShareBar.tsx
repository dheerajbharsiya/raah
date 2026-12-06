"use client";

import { useEffect, useState } from "react";

export default function ShareBar({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => setUrl(window.location.href), []);

  // Open the skill card when someone follows a "#skill-…" link, or loads one.
  useEffect(() => {
    const openHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView({ block: "start" });
      }
    };
    openHash();
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  function print() {
    // Open every section so the PDF contains everything, then restore.
    const all = Array.from(document.querySelectorAll("details"));
    const was = all.map((d) => d.open);
    all.forEach((d) => (d.open = true));
    const restore = () => {
      all.forEach((d, i) => (d.open = was[i]));
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  }

  const wa = url ? `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}` : "#";
  const btn = "rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium hover:bg-soft";

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={btn}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      <a href={wa} target="_blank" rel="noreferrer" className={btn}>
        Share on WhatsApp
      </a>
      <button type="button" onClick={print} className={btn}>
        Save as PDF / Print
      </button>
    </div>
  );
}
