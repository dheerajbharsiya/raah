import type { Profile, KnownKey, Level } from "./types.ts";

export const KNOWN_KEYS: KnownKey[] = ["html-css", "javascript", "php", "python", "sql", "git", "dsa"];

export const DEFAULT_PROFILE: Profile = {
  year: 3,
  college: "mid",
  branch: "cs-it",
  weekdayHours: 2,
  weekendHours: 4,
  months: 6,
  known: { "html-css": 0, javascript: 0, php: 0, python: 0, sql: 0, git: 0, dsa: 0 },
  device: "laptop",
  budget: "free",
  language: "any",
  style: "mixed",
  interest: "not-sure",
  target: "any",
  city: "indore",
  goal: "job",
};

const pick = <T extends string | number>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

const num = (v: unknown, min: number, max: number, fallback: number, step = 0.5): number => {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.min(max, Math.max(min, n));
  return Math.round(clamped / step) * step;
};

/** Turn anything (including user-edited URLs) into a safe Profile. */
export function sanitizeProfile(input: unknown): Profile {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const d = DEFAULT_PROFILE;
  const known = { ...d.known };
  const k = (o.known && typeof o.known === "object" ? o.known : {}) as Record<string, unknown>;
  for (const key of KNOWN_KEYS) known[key] = pick<Level>(k[key], [0, 1, 2], 0);

  return {
    year: pick(o.year, [1, 2, 3, 4, 5] as const, d.year),
    college: pick(o.college, ["top", "mid", "local", "online"] as const, d.college),
    branch: pick(o.branch, ["cs-it", "other-engg", "bca-mca", "other"] as const, d.branch),
    weekdayHours: num(o.weekdayHours, 0, 8, d.weekdayHours),
    weekendHours: num(o.weekendHours, 0, 12, d.weekendHours),
    months: num(o.months, 3, 6, d.months, 1),
    known,
    device: pick(o.device, ["laptop", "phone"] as const, d.device),
    budget: pick(o.budget, ["free", "some"] as const, d.budget),
    language: pick(o.language, ["en", "hi", "any"] as const, d.language),
    style: pick(o.style, ["video", "text", "mixed"] as const, d.style),
    interest: pick(o.interest, ["web", "ai", "data", "not-sure"] as const, d.interest),
    target: pick(o.target, ["service", "product", "any"] as const, d.target),
    city: pick(o.city, ["indore", "bhopal", "metro", "remote", "other"] as const, d.city),
    goal: pick(o.goal, ["job", "internship", "freelance"] as const, d.goal),
  };
}

const toB64Url = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64Url = (s: string) => {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  return atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
};

export function encodeProfile(p: Profile): string {
  return toB64Url(JSON.stringify(p)); // JSON of our own fields is plain ASCII
}

export function decodeProfile(s: string | undefined | null): Profile {
  if (!s) return DEFAULT_PROFILE;
  try {
    return sanitizeProfile(JSON.parse(fromB64Url(s)));
  } catch {
    return DEFAULT_PROFILE;
  }
}

/** Small stable hash, used to key saved progress in the browser. */
export function hashString(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
