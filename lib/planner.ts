import type { Plan, PlanSkill, Profile, Resource, Skill, Tier, Track, Week, WeekItem } from "./types.ts";
import { SKILL_BY_ID } from "./content/skills.ts";
import { TRACKS, TRACK_BY_ID } from "./content/tracks.ts";

export const WEEKS_PER_MONTH = 4.345;
/** Students miss days. Plan only 85% of their stated hours. */
export const BUFFER = 0.85;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function weeklyHoursOf(p: Profile): number {
  return p.weekdayHours * 5 + p.weekendHours * 2;
}

const ALT_WHY: Record<string, string> = {
  "fullstack-js":
    "One language (JavaScript) for browser and server, plus SQL and APIs that carry over to AI apps and other web paths.",
  "ai-apps":
    "Add LLM apps, RAG and agents on top of web basics. See the market notes for how large AI-led fresher hiring really is.",
  "php-laravel":
    "Reuses the PHP you already know, so you reach a job-ready project sooner. Check local openings first. JavaScript is added as an optional next step.",
  "data-analyst":
    "SQL, Excel/Python and dashboards. Less pure coding, a good fit if you like numbers and explaining findings.",
};

export function recommendTrack(p: Profile): { id: string; why: string[]; alternatives: { id: string; why: string }[] } {
  const eff = weeklyHoursOf(p) * BUFFER;
  const phpKnown = p.known.php >= 1;
  const why: string[] = [];
  let id = "fullstack-js";

  if (p.interest === "ai") {
    id = "ai-apps";
    why.push(
      "You picked AI. AI apps are built on top of ordinary software skills, so this path builds web basics first and then adds LLM apps, RAG and agents.",
    );
  } else if (p.interest === "data") {
    id = "data-analyst";
    why.push("You picked data. This path covers SQL, Excel, Python and dashboards, the usual toolkit for entry-level analyst work.");
  } else if (p.interest === "web" && phpKnown && eff < 14) {
    id = "php-laravel";
    why.push(
      "You already know some PHP and have limited weekly hours. Laravel reuses what you know, so you reach a job-ready project sooner. Check local openings before you commit.",
    );
  } else if (p.interest === "web") {
    id = "fullstack-js";
    why.push("You picked web development. React and Node let you build a whole app in one language, and the skills carry over to AI apps.");
    if (phpKnown) why.push("Your PHP knowledge helps: you already understand servers, forms and databases.");
  } else {
    why.push(
      "Not sure yet? Full-stack JavaScript is a flexible start: what you learn (JavaScript, SQL, APIs) carries over to AI apps and other web paths.",
    );
  }

  const others = TRACKS.filter((t) => t.id !== id).map((t) => t.id);
  if (phpKnown) others.sort((a, b) => Number(b === "php-laravel") - Number(a === "php-laravel"));
  return { id, why, alternatives: others.map((o) => ({ id: o, why: ALT_WHY[o] })) };
}

/** Put the resources that fit the student's language and style first. */
export function sortResources(resources: Resource[], p: Pick<Profile, "language" | "style">): Resource[] {
  const score = (r: Resource) => {
    let s = 0;
    if (p.language === "hi" && r.lang === "hi") s -= 2;
    if (p.language === "en" && r.lang === "hi") s += 2;
    if (p.style === "video" && r.kind === "video") s -= 1;
    if (p.style === "text" && (r.kind === "text" || r.kind === "course")) s -= 1;
    if (r.kind === "practice") s -= 0.5;
    return s;
  };
  return resources
    .map((r, i) => ({ r, i }))
    .sort((a, b) => score(a.r) - score(b.r) || a.i - b.i)
    .map((x) => x.r);
}

export function howToStudy(skill: Skill, style: Profile["style"]): string[] {
  const build = Math.round(skill.practice * 10);
  const out = [
    `Out of every 10 hours here, spend about ${10 - build} learning and ${build} building.`,
  ];
  if (style === "video") out.push("Watch at 1.25x in 20-30 minute chunks. After each chunk, pause and rebuild what you saw from memory.");
  else if (style === "text") out.push("Read with your editor open and run every example yourself. Change it and break it on purpose.");
  else out.push("Skim the docs for the idea, watch one video for what is confusing, then close both and build.");
  out.push(`Check yourself: ${skill.doneWhen}`);
  return out;
}

function routineFor(p: Profile): Plan["routine"] {
  const h = p.weekdayHours;
  const w = p.weekendHours;
  const weekday: string[] = [];
  if (h <= 0) weekday.push("No weekday time? Use 10-15 minutes for one coding problem or a quick revision.");
  else if (h <= 1.5) {
    weekday.push("About 20 minutes: learn one small idea.");
    weekday.push(`About ${Math.round(h * 60 - 20)} minutes: build or solve problems. Type the code yourself.`);
  } else {
    const rest = h * 60 - 30;
    const learn = Math.round((rest * 0.4) / 5) * 5;
    weekday.push("First 30 minutes: revise yesterday and fix one thing you left unfinished.");
    weekday.push(`Next ${learn} minutes: learn the new idea.`);
    weekday.push(`Last ${Math.round(rest - learn)} minutes: build, with no tutorial open.`);
  }
  const weekend: string[] = [];
  if (w <= 0) weekend.push("Use half an hour on Sunday for a weekly review and to plan the next week.");
  else {
    weekend.push(`One long build block (about ${round1(w * 0.7)}h): work on your project, no tutorial.`);
    weekend.push(`Last ${round1(w * 0.3)}h: weekly review, push to GitHub, and plan next week.`);
  }
  const rules = [
    p.style === "video"
      ? "Watch at 1.25x in short chunks, then rebuild from memory."
      : "Type every example yourself. Do not copy-paste until you can write it from memory.",
    "Build more than you watch. For every hour of video or reading, spend at least an hour building.",
    "Stuck rule: struggle for 20 minutes, then search, then ask an AI assistant to explain the error (not write the code), then ask a friend or forum.",
    "Use AI to learn faster, not to skip learning. Write the first version yourself, because you will be asked to explain your code.",
    "Push to GitHub after every study day. A green history is proof of consistency.",
    "If you miss a week, do not restart. Continue from where you stopped. The plan has buffer built in.",
  ];
  return { weekday, weekend, rules };
}

interface Entry {
  skill: Skill;
  hours: number;
  scale: number;
  tier: Tier;
  note?: string;
}

export function buildPlan(profile: Profile, trackId?: string): Plan {
  const rec = recommendTrack(profile);
  const chosen: Track = (trackId && TRACK_BY_ID[trackId]) || TRACK_BY_ID[rec.id];
  const manual = chosen.id !== rec.id;
  const why = manual
    ? [`You chose this track. ${chosen.tagline}`]
    : rec.why;
  const alternatives = TRACKS.filter((t) => t.id !== chosen.id).map((t) => ({ id: t.id, why: ALT_WHY[t.id] }));
  if (profile.known.php >= 1) alternatives.sort((a, b) => Number(b.id === "php-laravel") - Number(a.id === "php-laravel"));

  const weeklyHours = weeklyHoursOf(profile);
  const eff = Math.max(1, weeklyHours * BUFFER);
  const targetWeeks = Math.round(profile.months * WEEKS_PER_MONTH);
  const available = eff * targetWeeks;

  // 1. Which skills, how many hours each
  const entries: Entry[] = [];
  for (const id of chosen.skills) {
    const skill = SKILL_BY_ID[id];
    if (!skill) throw new Error(`Unknown skill ${id} in track ${chosen.id}`);
    const targetTier = skill.targets?.[profile.target];
    if (targetTier === "skip") continue;
    let tier: Tier = targetTier ?? chosen.tierOverrides?.[id] ?? skill.tier;
    if (profile.goal === "freelance") {
      if (id === "aptitude") continue;
      if (id === "dsa-basics") tier = "stretch";
    }
    let scale = 1;
    let note: string | undefined;
    if (skill.knownKey) {
      const lvl = profile.known[skill.knownKey];
      if (lvl === 2) {
        scale = 0.25;
        note = "You said you are comfortable here, so skim it and test yourself against the 'Done when' check. If you struggle, go back.";
      } else if (lvl === 1) {
        scale = 0.6;
        note = "You have some experience, so this is shortened.";
      }
    }
    if (skill.id === "javascript" && scale === 1 && (profile.known.php >= 1 || profile.known.python >= 1)) {
      scale = 0.85;
      note = "Shortened a little because you already know another language.";
    }
    entries.push({ skill, hours: Math.max(2, Math.round(skill.hours * scale)), scale, tier, note });
  }

  // 2. Trim optional skills from the end until it fits
  const kept = [...entries];
  const dropped: Skill[] = [];
  let total = kept.reduce((s, e) => s + e.hours, 0);
  while (total > available) {
    let idx = -1;
    for (let i = kept.length - 1; i >= 0; i--) {
      if (kept[i].tier === "stretch") {
        idx = i;
        break;
      }
    }
    if (idx === -1) break;
    const [gone] = kept.splice(idx, 1);
    dropped.unshift(gone.skill);
    total -= gone.hours;
  }

  // 3. Feasibility
  const monthsNeeded = Math.max(1, Math.ceil(total / eff / WEEKS_PER_MONTH));
  let feasibility: Plan["feasibility"];
  let verdict: string;
  const slack = Math.round(available - total);
  if (total > available) {
    feasibility = "extend";
    const weeklyNeeded = total / (targetWeeks * BUFFER);
    const extra = Math.max(1, Math.ceil(weeklyNeeded - weeklyHours));
    verdict = `At ${weeklyHours} hours a week, even the essentials need about ${monthsNeeded} months, not ${profile.months}. To finish in ${profile.months} months you would need about ${extra} more hours a week. The order below is still right, so follow it at your pace and start applying when the plan says to.`;
  } else if (dropped.length > 0) {
    feasibility = "trimmed";
    verdict = `Your ${profile.months} months cannot fit everything, so ${dropped.length} optional skill${dropped.length > 1 ? "s were" : " was"} moved out (${dropped.map((d) => d.title).join(", ")}). Add ${dropped.length > 1 ? "them" : "it"} back after you start applying.`;
  } else if (available / total < 1.12) {
    feasibility = "tight";
    verdict = `Doable, but tight. You need about ${Math.round(total)} hours and have about ${Math.round(available)}. Missing more than a week or two will push you past ${profile.months} months.`;
  } else {
    feasibility = "comfortable";
    verdict = `Good news: ${weeklyHours} hours a week is enough for the full path in ${profile.months} months, with about ${slack} hours to spare. The spare time goes into a job sprint at the end.`;
  }

  // 4. Schedule skills along a timeline of hours
  const planSkills: PlanSkill[] = [];
  let cursor = 0;
  const spans: { s: number; e: number; entry: Entry }[] = [];
  for (const e of kept) {
    const start = cursor;
    const end = cursor + e.hours;
    spans.push({ s: start, e: end, entry: e });
    planSkills.push({
      skill: e.skill,
      hours: e.hours,
      scale: e.scale,
      note: e.note,
      startWeek: Math.floor(start / eff + 1e-9) + 1,
      endWeek: Math.max(Math.floor(start / eff + 1e-9) + 1, Math.ceil(end / eff - 1e-9)),
    });
    cursor = end;
  }
  total = cursor;
  const neededWeeks = Math.max(1, Math.ceil(total / eff - 1e-9));
  const totalWeeks = total < available ? Math.max(neededWeeks, targetWeeks) : neededWeeks;

  // 5. When to start applying
  const frac = profile.year >= 4 ? 0.6 : 0.75;
  const fracWeek = Math.floor((frac * total) / eff) + 1;
  const firstCapstoneEnd = planSkills.find((p) => p.skill.id.includes("capstone"))?.endWeek ?? fracWeek;
  const applyWeek = Math.min(totalWeeks, Math.max(fracWeek, firstCapstoneEnd));

  // 6. Week-by-week breakdown
  const weeks: Week[] = [];
  for (let w = 1; w <= totalWeeks; w++) {
    const ws = (w - 1) * eff;
    const we = w * eff;
    const items: WeekItem[] = [];
    let milestone: string | undefined;
    for (const sp of spans) {
      const overlap = Math.min(we, sp.e) - Math.max(ws, sp.s);
      if (overlap <= 0.01) continue;
      const h = round1(overlap);
      const practice = round1(h * sp.entry.skill.practice);
      const isEnd = sp.e <= we + 1e-9;
      items.push({
        key: `${sp.entry.skill.id}:${w}`,
        skillId: sp.entry.skill.id,
        title: sp.entry.skill.title,
        hours: h,
        theory: round1(h - practice),
        practice,
        isStart: sp.s >= ws - 1e-9,
        isEnd,
      });
      if (isEnd && sp.entry.skill.id.includes("capstone")) {
        milestone = `Milestone: "${sp.entry.skill.title}" finished. Make sure it is live and has a README.`;
      }
    }
    if (we > total + 0.01) {
      const bs = Math.max(ws, total);
      const bh = round1(we - bs);
      if (bh > 0.01) {
        items.push({
          key: `buffer:${w}`,
          skillId: "buffer",
          title: "Job sprint: apply daily, do mock interviews, polish projects",
          hours: bh,
          theory: round1(bh * 0.1),
          practice: round1(bh * 0.9),
          isStart: false,
          isEnd: false,
          isBuffer: true,
        });
      }
    }
    if (w === applyWeek) {
      milestone = (milestone ? milestone + " " : "") + "Start applying this week, even if you are not 'ready'. Keep learning while you apply.";
    }
    weeks.push({
      index: w,
      month: Math.floor((w - 1) / WEEKS_PER_MONTH) + 1,
      hours: round1(items.reduce((s, i) => s + i.hours, 0)),
      items,
      beyondTarget: w > targetWeeks,
      milestone,
    });
  }

  // 7. Honest warnings
  const warnings: string[] = [];
  if (weeklyHours < 8) {
    warnings.push(
      `At ${weeklyHours} hours a week, consistency matters more than speed. If you can find even 3 more hours, the timeline shrinks a lot.`,
    );
  }
  if (profile.device === "phone") {
    warnings.push(
      "Development needs a laptop or PC. Until you have one (college lab, library, a friend's, or a second-hand laptop), use your phone for reading and practice problems, and do the building on a computer.",
    );
  }
  if (profile.college === "local" || profile.college === "online") {
    warnings.push(
      `Campus placement drives may be limited at your college, so plan on off-campus applications from week ${applyWeek}. A live project and an active GitHub matter even more for you.`,
    );
  } else if (profile.college === "mid") {
    warnings.push("Use your campus drives, but do not depend on them. Apply off-campus from the week shown below as well.");
  }
  if (profile.branch === "other-engg" || profile.branch === "other") {
    warnings.push(
      "You will compete with CS graduates, so projects plus fundamentals (SQL, problem solving) are how you level the field. Be ready to explain why you moved into IT.",
    );
  }
  if (profile.year === 5) {
    warnings.push(
      "Since you have passed out, start applying early and be ready to talk about the time since graduation. Project work during this period is good evidence.",
    );
  }
  if (profile.year <= 2) {
    warnings.push(
      "You have time on your side. Use it: finish this plan, then aim for an internship in your final two years rather than rushing a full-time job now.",
    );
  }
  if (feasibility === "extend" && applyWeek > targetWeeks) {
    warnings.push(`Your application start (week ${applyWeek}) falls after your ${profile.months}-month target. Extra hours each week would bring it forward.`);
  }

  return {
    track: chosen,
    why,
    alternatives,
    weeklyHours,
    effectiveWeekly: round1(eff),
    targetWeeks,
    totalWeeks,
    requiredHours: Math.round(total),
    availableHours: Math.round(available),
    feasibility,
    verdict,
    monthsNeeded,
    applyWeek,
    skills: planSkills,
    dropped,
    weeks,
    warnings,
    routine: routineFor(profile),
  };
}
