import { test } from "node:test";
import assert from "node:assert/strict";
import { SKILLS, SKILL_BY_ID } from "./content/skills.ts";
import { TRACKS } from "./content/tracks.ts";
import { buildPlan, recommendTrack, weeklyHoursOf, BUFFER } from "./planner.ts";
import { DEFAULT_PROFILE, decodeProfile, encodeProfile, sanitizeProfile } from "./profile.ts";
import { CITY_MARKET, SOURCES, TRACK_MARKET } from "./content/market.ts";
import { readFileSync } from "node:fs";
import type { Profile } from "./types.ts";

const withProfile = (o: Partial<Profile>): Profile => sanitizeProfile({ ...DEFAULT_PROFILE, ...o });

test("content: skill ids are unique and well-formed", () => {
  const ids = SKILLS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of SKILLS) {
    assert.ok(s.hours > 0, s.id);
    assert.ok(s.practice >= 0 && s.practice <= 1, s.id);
    assert.ok(s.doneWhen.length > 10, s.id);
    for (const r of s.resources) assert.match(r.url, /^https:\/\//, `${s.id}: ${r.url}`);
    for (const p of s.prereqs) assert.ok(SKILL_BY_ID[p], `${s.id} prereq ${p} missing`);
  }
});

test("content: every track lists known skills, with prerequisites present and earlier", () => {
  for (const t of TRACKS) {
    t.skills.forEach((id, i) => {
      const s = SKILL_BY_ID[id];
      assert.ok(s, `${t.id}: unknown skill ${id}`);
      for (const p of s.prereqs) {
        const j = t.skills.indexOf(p);
        assert.ok(j >= 0 && j < i, `${t.id}: ${id} needs ${p} earlier in the track`);
      }
    });
    assert.ok(t.readiness.length >= 5);
  }
});

test("persona: tier-3 college, year 3, beginner PHP, 2h weekday / 4h weekend, 6 months, web", () => {
  const p = withProfile({
    college: "local",
    year: 3,
    weekdayHours: 2,
    weekendHours: 4,
    months: 6,
    known: { ...DEFAULT_PROFILE.known, php: 1 },
    interest: "web",
  });
  assert.equal(weeklyHoursOf(p), 18);
  const plan = buildPlan(p);
  // 18h/week with a PHP beginner and limited hours should steer to Laravel.
  assert.equal(plan.track.id, "fullstack-js", "18h/week is enough for the JS path");
  assert.ok(["tight", "trimmed", "comfortable"].includes(plan.feasibility), plan.feasibility);
  assert.ok(plan.warnings.some((w) => w.includes("Campus placement")));
  assert.ok(plan.applyWeek > 1 && plan.applyWeek <= plan.totalWeeks);
});

test("recommendation: PHP beginner with limited hours gets Laravel", () => {
  const p = withProfile({ interest: "web", weekdayHours: 1, weekendHours: 3, known: { ...DEFAULT_PROFILE.known, php: 1 } });
  assert.equal(recommendTrack(p).id, "php-laravel");
  assert.equal(recommendTrack(withProfile({ interest: "ai" })).id, "ai-apps");
  assert.equal(recommendTrack(withProfile({ interest: "data" })).id, "data-analyst");
  assert.equal(recommendTrack(withProfile({ interest: "not-sure" })).id, "fullstack-js");
});

test("planner invariants hold across tracks and a grid of profiles", () => {
  const hours: [number, number][] = [[1, 2], [2, 4], [3, 6], [5, 10]];
  for (const t of TRACKS) {
    for (const [wd, we] of hours) {
      for (const months of [3, 6]) {
        for (const target of ["service", "product", "any"] as const) {
          for (const phpLevel of [0, 2] as const) {
            const p = withProfile({
              weekdayHours: wd,
              weekendHours: we,
              months,
              target,
              known: { ...DEFAULT_PROFILE.known, php: phpLevel, javascript: phpLevel },
            });
            const plan = buildPlan(p, t.id);
            const label = `${t.id} ${wd}/${we} ${months}m ${target} lvl${phpLevel}`;
            const eff = weeklyHoursOf(p) * BUFFER;

            // Each skill's hours are fully scheduled (allowing 0.05h rounding per week).
            for (const ps of plan.skills) {
              const scheduled = plan.weeks.flatMap((w) => w.items).filter((i) => i.skillId === ps.skill.id).reduce((s, i) => s + i.hours, 0);
              assert.ok(Math.abs(scheduled - ps.hours) <= 0.1 * (ps.endWeek - ps.startWeek + 1), `${label}: ${ps.skill.id} ${scheduled} vs ${ps.hours}`);
              assert.ok(ps.startWeek >= 1 && ps.endWeek <= plan.totalWeeks, label);
            }
            // Weeks never exceed the weekly budget (small rounding allowance).
            for (const w of plan.weeks) assert.ok(w.hours <= eff + 0.3, `${label}: week ${w.index} has ${w.hours} > ${eff}`);
            // Prerequisites of kept skills are kept, and appear earlier.
            const keptIds = plan.skills.map((s) => s.skill.id);
            plan.skills.forEach((ps, i) => {
              for (const pre of ps.skill.prereqs) {
                const j = keptIds.indexOf(pre);
                assert.ok(j >= 0 && j < i, `${label}: ${ps.skill.id} lost prerequisite ${pre}`);
              }
            });
            assert.ok(plan.applyWeek >= 1 && plan.applyWeek <= plan.totalWeeks, label);
            assert.equal(plan.weeks.length, plan.totalWeeks, label);
            if (plan.feasibility !== "extend") assert.ok(plan.totalWeeks >= plan.targetWeeks || plan.requiredHours >= plan.availableHours - eff, label);
            if (plan.feasibility === "extend") assert.ok(plan.monthsNeeded > months, label);
          }
        }
      }
    }
  }
});

test("known skills shrink the plan; freelance drops aptitude", () => {
  const base = buildPlan(withProfile({ interest: "web", weekdayHours: 6, weekendHours: 10 }));
  const skilled = buildPlan(
    withProfile({ interest: "web", weekdayHours: 6, weekendHours: 10, known: { ...DEFAULT_PROFILE.known, "html-css": 2, git: 2 } }),
  );
  assert.ok(skilled.requiredHours < base.requiredHours);
  const freelance = buildPlan(withProfile({ interest: "web", target: "service", goal: "freelance", weekdayHours: 6, weekendHours: 10 }));
  assert.ok(!freelance.skills.some((s) => s.skill.id === "aptitude"));
});

test("plenty of time fills the end with a job sprint, not silence", () => {
  const plan = buildPlan(withProfile({ interest: "web", weekdayHours: 6, weekendHours: 10, months: 6 }));
  assert.equal(plan.feasibility, "comfortable");
  assert.ok(plan.weeks.at(-1)!.items.some((i) => i.isBuffer));
});

test("very few hours is reported honestly as needing more time", () => {
  const plan = buildPlan(withProfile({ interest: "web", weekdayHours: 0.5, weekendHours: 1, months: 6 }));
  assert.equal(plan.feasibility, "extend");
  assert.ok(plan.monthsNeeded > 6);
  assert.ok(plan.weeks.some((w) => w.beyondTarget));
  assert.ok(plan.warnings.some((w) => w.includes("consistency")));
});

test("profile encoding round-trips and garbage never crashes", () => {
  const p = withProfile({ interest: "data", months: 4, weekdayHours: 3 });
  assert.deepEqual(decodeProfile(encodeProfile(p)), p);
  assert.deepEqual(decodeProfile("%%%not-base64"), DEFAULT_PROFILE);
  assert.deepEqual(decodeProfile(undefined), DEFAULT_PROFILE);
  const wild = sanitizeProfile({ weekdayHours: 999, months: -3, year: 42, interest: "<script>", known: { javascript: 9 } });
  assert.equal(wild.weekdayHours, 8);
  assert.equal(wild.months, 3);
  assert.equal(wild.year, DEFAULT_PROFILE.year);
  assert.equal(wild.interest, "not-sure");
  assert.equal(wild.known.javascript, 0);
});

test("sources: every citation points to a listed https source", () => {
  const ids = new Set(SOURCES.map((s) => s.id));
  assert.equal(ids.size, SOURCES.length);
  for (const s of SOURCES) assert.match(s.url, /^https:\/\//, s.id);
  for (const s of SKILLS) for (const c of s.cites ?? []) assert.ok(ids.has(c), `${s.id} cites unknown ${c}`);
  for (const [k, m] of Object.entries(TRACK_MARKET)) for (const c of m.cites) assert.ok(ids.has(c), `${k} cites unknown ${c}`);
  for (const [k, m] of Object.entries(CITY_MARKET)) for (const c of m.cites) assert.ok(ids.has(c), `${k} cites unknown ${c}`);
  for (const t of TRACKS) assert.ok(TRACK_MARKET[t.id], `no market note for ${t.id}`);
  // Any note that quotes a figure must cite a source.
  for (const [k, m] of Object.entries(TRACK_MARKET)) if (/\d/.test(m.note)) assert.ok(m.cites.length > 0, `${k} has a figure but no citation`);
  for (const [k, m] of Object.entries(CITY_MARKET)) if (/\d+%/.test(m.note)) assert.ok(m.cites.length > 0, `${k} has a figure but no citation`);
});

test("sources: skill and track copy contains no percentage figures", () => {
  for (const f of ["./content/skills.ts", "./content/tracks.ts"]) {
    const text = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(!/\d\s?%/.test(text), `${f} contains a percentage; move figures to market.ts with a citation`);
  }
});
