import Link from "next/link";
import { MARKET_AS_OF } from "@/lib/content/market";
import Cites, { SourceList } from "@/components/Cites";

const STEPS = [
  { n: "1", t: "Tell us about you", d: "Your hours, college, year, what you already know and what you want. Takes about 2 minutes." },
  { n: "2", t: "Get a plan that fits", d: "Skills in the right order, week by week, with free-to-start resources and a project for every step." },
  { n: "3", t: "Follow it, tick it off", d: "Track your progress on your phone. Share the plan with a friend or save it as a PDF." },
];

const DIFFS: { t: string; d: React.ReactNode }[] = [
  { t: "Honest about time", d: "If your hours are not enough for 6 months, we say so and show what to cut or how long it really takes." },
  {
    t: "Proof over certificates",
    d: (
      <>
        Every skill ends with something you build and put on GitHub, because projects and portfolios are increasingly
        part of how freshers are screened.
        <Cites ids={["c360"]} />
      </>
    ),
  },
  { t: "Made for your situation", d: "Tier-3 college, phone-only, Hindi videos, no money: the plan changes for each of these." },
  {
    t: "AI after the basics",
    d: (
      <>
        You learn to build with LLM APIs, RAG and agents, but only after the web basics, because AI-led roles are still
        a small share of fresher hiring.
        <Cites ids={["bt"]} />
      </>
    ),
  },
];

export default function Home() {
  return (
    <div className="space-y-14">
      <section className="pt-4">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand">Pehli IT job ka seedha raasta</p>
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          A 6-month roadmap to your first IT job. Built for <span className="text-brand">your</span> college and your hours.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Free. No login. Answer a few questions and get a week-by-week plan, shaped by what recent hiring reports say
          about fresher jobs, including AI.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/start"
            className="rounded-xl bg-brand px-6 py-3 text-base font-bold text-brand-ink shadow-sm hover:opacity-90"
          >
            Make my roadmap (2 min)
          </Link>
          <span className="text-sm text-muted">Works on your phone. Your answers live in the link. We do not store them.</span>
        </div>
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="mb-4 text-xl font-bold">How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-2xl border border-line bg-surface p-5">
              <span className="mb-2 grid h-8 w-8 place-items-center rounded-full bg-soft font-bold text-brand">{s.n}</span>
              <h3 className="font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="diff">
        <h2 id="diff" className="mb-4 text-xl font-bold">Why this is different from a YouTube playlist</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {DIFFS.map((d) => (
            <div key={d.t} className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="font-semibold">{d.t}</h3>
              <p className="mt-1 text-sm text-muted">{d.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="market" className="rounded-2xl border border-line bg-soft p-6">
        <h2 id="market" className="text-xl font-bold">The market, in plain words (checked {MARKET_AS_OF})</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li>
            The IT sector’s share of fresher hiring fell from 32% in 2025 to 24% in 2026, while demand for technology
            professionals overall grew 10%.
            <Cites ids={["bt"]} />
          </li>
          <li>
            Overall entry-level hiring was down 10% year on year in July 2026, so fresher hiring is under pressure.
            <Cites ids={["bt"]} />
          </li>
          <li>
            Generative AI/LLM (+26% year on year) and AI/ML (+22%) are the fastest-growing skill areas. QA/test
            automation (−2%) and IT support/helpdesk (−3%) are declining.
            <Cites ids={["ys"]} />
          </li>
          <li>
            AI-led roles are about 4% of fresher hiring, and over half of those are in AI operations (data analysis,
            prompt engineering, AI operations and testing) rather than building models.
            <Cites ids={["bt"]} />
          </li>
          <li>
            Nearly six in ten fresher postings prefer or require internship experience, and employers increasingly look
            at projects and portfolios.
            <Cites ids={["bt", "c360"]} />
          </li>
        </ul>
        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Sources</h3>
        <SourceList />
      </section>

      <section className="text-center">
        <Link
          href="/start"
          className="inline-block rounded-xl bg-brand px-6 py-3 text-base font-bold text-brand-ink hover:opacity-90"
        >
          Start now. It is free.
        </Link>
      </section>
    </div>
  );
}
