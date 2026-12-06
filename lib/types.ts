// Shared types for Raah. No runtime code here.

export type Level = 0 | 1 | 2; // 0 = never tried, 1 = beginner, 2 = comfortable
export type KnownKey = "html-css" | "javascript" | "php" | "python" | "sql" | "git" | "dsa";
export type Interest = "web" | "ai" | "data" | "not-sure";
export type Target = "service" | "product" | "any";
export type Goal = "job" | "internship" | "freelance";
export type Phase = "foundation" | "core" | "build" | "ai" | "hire";
export type Tier = "core" | "stretch";

export interface Profile {
  year: 1 | 2 | 3 | 4 | 5; // 5 = already passed out
  college: "top" | "mid" | "local" | "online";
  branch: "cs-it" | "other-engg" | "bca-mca" | "other";
  weekdayHours: number; // hours per day, Mon-Fri
  weekendHours: number; // hours per day, Sat-Sun
  months: number; // 3..6
  known: Record<KnownKey, Level>;
  device: "laptop" | "phone";
  budget: "free" | "some";
  language: "en" | "hi" | "any";
  style: "video" | "text" | "mixed";
  interest: Interest;
  target: Target;
  city: "indore" | "bhopal" | "metro" | "remote" | "other";
  goal: Goal;
}

export interface Resource {
  title: string;
  url: string;
  kind: "video" | "text" | "practice" | "course";
  lang: "en" | "hi";
  free: boolean;
}

export interface Skill {
  id: string;
  title: string;
  phase: Phase;
  why: string;
  cites?: string[]; // ids from lib/content/market.ts SOURCES
  hours: number; // for a complete beginner (our estimate)
  practice: number; // 0..1 share of time that must be hands-on
  tier: Tier;
  // How this skill's tier changes with the student's target employer type.
  targets?: Partial<Record<Target, Tier | "skip">>;
  knownKey?: KnownKey; // if the student already knows this, hours shrink
  prereqs: string[];
  resources: Resource[];
  project?: { title: string; brief: string };
  doneWhen: string;
}

export interface Track {
  id: string;
  title: string;
  tagline: string;
  forWhom: string;
  outcome: string;
  roles: string[];
  skills: string[]; // ordered, prerequisites first
  tierOverrides?: Record<string, Tier>; // skills that are optional in this track only
  readiness: string[]; // "am I ready to apply?" checklist
}

export interface PlanSkill {
  skill: Skill;
  hours: number;
  scale: number;
  startWeek: number; // 1-based
  endWeek: number;
  note?: string;
}

export interface WeekItem {
  key: string; // stable id for progress ticks
  skillId: string;
  title: string;
  hours: number;
  theory: number;
  practice: number;
  isStart: boolean;
  isEnd: boolean;
  isBuffer?: boolean;
}

export interface Week {
  index: number; // 1-based
  month: number; // 1-based
  hours: number;
  items: WeekItem[];
  beyondTarget: boolean; // falls after the student's chosen number of months
  milestone?: string;
}

export interface Plan {
  track: Track;
  why: string[];
  alternatives: { id: string; why: string }[];
  weeklyHours: number;
  effectiveWeekly: number;
  targetWeeks: number;
  totalWeeks: number;
  requiredHours: number;
  availableHours: number;
  feasibility: "comfortable" | "tight" | "trimmed" | "extend";
  verdict: string;
  monthsNeeded: number;
  applyWeek: number;
  skills: PlanSkill[];
  dropped: Skill[];
  weeks: Week[];
  warnings: string[];
  routine: { weekday: string[]; weekend: string[]; rules: string[] };
}
