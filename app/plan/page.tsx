import type { Metadata } from "next";
import Link from "next/link";
import { buildPlan, howToStudy, sortResources } from "@/lib/planner";
import { decodeProfile, encodeProfile, hashString } from "@/lib/profile";
import { TRACK_BY_ID } from "@/lib/content/tracks";
import { CITY_MARKET, MARKET_AS_OF, TRACK_MARKET } from "@/lib/content/market";
import Cites, { SourceList } from "@/components/Cites";
import Timeline from "@/components/Timeline";
import Readiness from "@/components/Readiness";
import ShareBar from "@/components/ShareBar";

type Search = { p?: string; t?: string };

export function generateMetadata({ searchParams }: { searchParams: Search }): Metadata {
  const plan = buildPlan(decodeProfile(searchParams.p), searchParams.t);
  return {
    title: `Roadmap: ${plan.track.title}`,
    robots: { index: false, follow: false }, // personal plans should not be indexed
  };
}

const BADGE: Record<string, { label: string; cls: string }> = {
  comfortable: { label: "Comfortable fit", cls: "bg-soft text-ok" },
  tight: { label: "Tight but doable", cls: "bg-soft text-warn" },
  trimmed: { label: "Trimmed to fit", cls: "bg-soft text-warn" },
  extend: { label: "Needs more time", cls: "bg-soft text-warn" },
};

const YEAR_LABEL = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "Final year", 5: "Passed out" } as const;

export default function PlanPage({ searchParams }: { searchParams: Search }) {
  const profile = decodeProfile(searchParams.p);
  const enc = encodeProfile(profile);
  const plan = buildPlan(profile, searchParams.t);
  const key = `raah:v1:${hashString(enc + plan.track.id)}`;
  const badge = BADGE[plan.feasibility];
  const market = TRACK_MARKET[plan.track.id];
  const city = CITY_MARKET[profile.city];
  const usedPct = Math.min(100, Math.round((plan.requiredHours / Math.max(1, plan.availableHours)) * 100));
  const applyMonth = plan.weeks[plan.applyWeek - 1]?.month ?? 1;

  return (
    <div className="space-y-10">
      {/* Header */}
      <section>
        <div className="no-print mb-3 flex flex-wrap items-center gap-3 text-sm">
          <Link href={`/start?p=${enc}`} className="underline">← Change my answers</Link>
        </div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Your roadmap</p>
        <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{plan.track.title}</h1>
        <p className="mt-2 text-muted">{plan.track.outcome}</p>
        <p className="mt-3 flex flex-wrap gap-2 text-xs">
          {[
            `${plan.weeklyHours} h/week`,
            `${profile.months} months`,
            YEAR_LABEL[profile.year],
            city.label,
          ].map((c) => (
            <span key={c} className="rounded-full border border-line bg-surface px-2.5 py-1">{c}</span>
          ))}
        </p>
        <div className="mt-4"><ShareBar title={`My 6-month IT roadmap: ${plan.track.title}`} /></div>
      </section>

      {/* Verdict */}
      <section aria-labelledby="fit" className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="fit" className="text-lg font-bold">Will this fit your time?</h2>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge.cls}`}>{badge.label}</span>
        </div>
        <p className="mt-2 text-sm">{plan.verdict}</p>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>Needed: {plan.requiredHours}h</span>
            <span>You have: {plan.availableHours}h in {profile.months} months</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div className="h-full bg-brand" style={{ width: `${usedPct}%` }} />
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-soft p-3">
            <dt className="text-xs text-muted">Start applying</dt>
            <dd className="font-bold">Week {plan.applyWeek} (month {applyMonth})</dd>
          </div>
          <div className="rounded-xl bg-soft p-3">
            <dt className="text-xs text-muted">Planned weekly study</dt>
            <dd className="font-bold">{plan.effectiveWeekly}h of your {plan.weeklyHours}h</dd>
          </div>
          <div className="col-span-2 rounded-xl bg-soft p-3 sm:col-span-1">
            <dt className="text-xs text-muted">Total length</dt>
            <dd className="font-bold">{plan.totalWeeks} weeks (about {plan.monthsNeeded > profile.months ? plan.monthsNeeded : profile.months} months)</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">
          Hours are our estimates for a beginner. They are not employer requirements, and your pace will differ.
        </p>
      </section>

      {/* Why this track */}
      <section aria-labelledby="why">
        <h2 id="why" className="mb-2 text-lg font-bold">Why this track</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {plan.why.map((w) => <li key={w}>{w}</li>)}
        </ul>
        <div className="no-print mt-4">
          <p className="mb-2 text-sm font-semibold">Prefer a different track?</p>
          <ul className="grid gap-2 sm:grid-cols-3">
            {plan.alternatives.map((a) => (
              <li key={a.id}>
                <Link href={`/plan?p=${enc}&t=${a.id}`} className="block h-full rounded-xl border border-line bg-surface p-3 text-sm hover:border-brand">
                  <span className="block font-semibold">{TRACK_BY_ID[a.id].title}</span>
                  <span className="mt-1 block text-xs text-muted">{a.why}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reality check */}
      {plan.warnings.length > 0 && (
        <section aria-labelledby="reality" className="rounded-2xl border border-line bg-soft p-5">
          <h2 id="reality" className="text-lg font-bold">Reality check</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
            {plan.warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </section>
      )}

      {/* Routine */}
      <section aria-labelledby="routine">
        <h2 id="routine" className="mb-3 text-lg font-bold">How to study (every week)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="mb-1 text-sm font-semibold">A weekday ({profile.weekdayHours}h)</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">{plan.routine.weekday.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="mb-1 text-sm font-semibold">A weekend day ({profile.weekendHours}h)</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">{plan.routine.weekend.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">{plan.routine.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>

      {/* Timeline */}
      <section aria-labelledby="timeline">
        <h2 id="timeline" className="mb-3 text-lg font-bold">Week-by-week plan</h2>
        <Timeline weeks={plan.weeks} storageKey={key} applyWeek={plan.applyWeek} months={profile.months} />
        {plan.dropped.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            Moved out to make it fit: {plan.dropped.map((d) => d.title).join(", ")}. Add {plan.dropped.length > 1 ? "them" : "it"} once you start applying.
          </p>
        )}
      </section>

      {/* Skills */}
      <section aria-labelledby="skills">
        <h2 id="skills" className="mb-3 text-lg font-bold">Every skill: why, how, what to build</h2>
        <div className="space-y-2">
          {plan.skills.map((ps) => {
            const s = ps.skill;
            return (
              <details key={s.id} id={`skill-${s.id}`} className="scroll-mt-16 rounded-2xl border border-line bg-surface">
                <summary className="flex flex-wrap items-center justify-between gap-2 p-4">
                  <span className="font-semibold">{s.title}</span>
                  <span className="text-xs text-muted">
                    {ps.hours}h · {ps.endWeek !== ps.startWeek ? `weeks ${ps.startWeek}-${ps.endWeek}` : `week ${ps.startWeek}`}
                  </span>
                </summary>
                <div className="space-y-4 border-t border-line p-4 text-sm">
                  {ps.note && <p className="rounded-lg bg-soft p-2 text-xs">{ps.note}</p>}
                  <p>{s.why}<Cites ids={s.cites} /></p>
                  <div>
                    <h3 className="mb-1 font-semibold">How to study this</h3>
                    <ul className="list-disc space-y-1 pl-5">{howToStudy(s, profile.style).map((h) => <li key={h}>{h}</li>)}</ul>
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold">Resources (free to start)</h3>
                    <ul className="space-y-1">
                      {sortResources(s.resources, profile).map((r) => (
                        <li key={r.url + r.title}>
                          <a className="underline" href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
                          <span className="ml-2 text-xs text-muted">{r.kind}{r.lang === "hi" ? " · Hindi" : ""}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {s.project && (
                    <div className="rounded-xl border border-line p-3">
                      <h3 className="font-semibold">Build: {s.project.title}</h3>
                      <p className="mt-1 text-muted">{s.project.brief}</p>
                    </div>
                  )}
                  <p><span className="font-semibold">Done when:</span> {s.doneWhen}</p>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {/* Readiness */}
      <section aria-labelledby="ready">
        <h2 id="ready" className="mb-2 text-lg font-bold">Am I ready to apply?</h2>
        <Readiness items={plan.track.readiness} storageKey={`${key}:ready`} />
        <p className="mt-3 text-sm text-muted">Roles to search for: {plan.track.roles.join(", ")}.</p>
      </section>

      {/* Market */}
      <section aria-labelledby="market" className="rounded-2xl border border-line bg-surface p-5">
        <h2 id="market" className="text-lg font-bold">Market notes (checked {MARKET_AS_OF})</h2>
        <p className="mt-2 text-sm">
          <span className="font-semibold">This track:</span> {market.note}
          <Cites ids={market.cites} />
        </p>
        <p className="mt-2 text-sm text-muted">
          <span className="font-semibold">Not verified:</span> {market.gap}
        </p>
        <p className="mt-3 text-sm">
          <span className="font-semibold">{city.label}:</span> {city.note}
          <Cites ids={city.cites} />
        </p>
        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Sources</h3>
        <SourceList />
      </section>
    </div>
  );
}
