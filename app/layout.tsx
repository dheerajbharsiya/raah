import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Raah: your 6-month IT job roadmap", template: "%s · Raah" },
  description:
    "A free, personalised 6-month roadmap to your first IT job, built for college students in tier-2 and tier-3 cities across India.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="no-print border-b border-line">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-sm text-brand-ink">R</span>
              Raah
            </Link>
            <Link
              href="/start"
              className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-brand-ink hover:opacity-90"
            >
              Make my roadmap
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <footer className="no-print mx-auto max-w-4xl px-4 pb-10 pt-4 text-xs text-muted">
          Raah is a free guide. A plan improves your odds but cannot promise a job. Resource links are third-party
          pages and may change, so tell us if one breaks.
        </footer>
      </body>
    </html>
  );
}
