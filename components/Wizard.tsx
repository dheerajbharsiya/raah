"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { KnownKey, Level, Profile } from "@/lib/types";
import { encodeProfile } from "@/lib/profile";
import { COMING_SOON } from "@/lib/content/tracks";

interface Opt<T> {
  value: T;
  label: string;
  hint?: string;
}

function Radios<T extends string | number>({
  name,
  legend,
  help,
  value,
  onChange,
  options,
  cols = 2,
}: {
  name: string;
  legend: string;
  help?: string;
  value: T;
  onChange: (v: T) => void;
  options: Opt<T>[];
  cols?: 1 | 2 | 3;
}) {
  const grid = cols === 3 ? "sm:grid-cols-3" : cols === 2 ? "sm:grid-cols-2" : "";
  return (
    <fieldset className="mb-6">
      <legend className="mb-1 font-semibold">{legend}</legend>
      {help && <p className="mb-2 text-sm text-muted">{help}</p>}
      <div className={`grid gap-2 ${grid}`}>
        {options.map((o) => (
          <label key={String(o.value)} className="block cursor-pointer">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span className="block rounded-xl border border-line bg-surface p-3 text-sm peer-checked:border-brand peer-checked:bg-soft peer-checked:ring-2 peer-checked:ring-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
              <span className="block font-medium">{o.label}</span>
              {o.hint && <span className="mt-0.5 block text-xs text-muted">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-6">
      <label htmlFor={id} className="mb-1 flex items-baseline justify-between font-semibold">
        <span>{label}</span>
        <span className="text-brand">
          {value} {unit}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[rgb(var(--brand))]"
      />
    </div>
  );
}

const LEVELS: Opt<Level>[] = [
  { value: 0, label: "Never" },
  { value: 1, label: "Beginner" },
  { value: 2, label: "Comfortable" },
];

const KNOWN_LABELS: Record<KnownKey, string> = {
  "html-css": "HTML & CSS",
  javascript: "JavaScript",
  php: "PHP",
  python: "Python",
  sql: "SQL / databases",
  git: "Git & GitHub",
  dsa: "Problem solving (DSA)",
};

const STEP_TITLES = ["About you", "Your time", "Your starting point", "Your goal"];

export default function Wizard({ initial }: { initial: Profile }) {
  const router = useRouter();
  const [p, setP] = useState<Profile>(initial);
  const [step, setStep] = useState(0);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((prev) => ({ ...prev, [k]: v }));

  const weekly = p.weekdayHours * 5 + p.weekendHours * 2;
  const tooLittle = weekly < 3;
  const last = step === STEP_TITLES.length - 1;

  function submit() {
    const enc = encodeProfile(p);
    try {
      localStorage.setItem("raah:profile", enc);
    } catch {
      /* private mode: fine */
    }
    router.push(`/plan?p=${enc}`);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (last) submit();
        else if (!(step === 1 && tooLittle)) setStep(step + 1);
      }}
    >
      <ol className="mb-6 flex gap-2" aria-label="Progress">
        {STEP_TITLES.map((t, i) => (
          <li key={t} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-brand" : "bg-line"}`} />
            <span className={`mt-1 block text-xs ${i === step ? "font-semibold" : "text-muted"}`}>
              {i + 1}. {t}
            </span>
          </li>
        ))}
      </ol>

      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {step === 0 && (
          <>
            <Radios
              name="year"
              legend="Which year are you in?"
              value={p.year}
              onChange={(v) => set("year", v as Profile["year"])}
              cols={3}
              options={[
                { value: 1, label: "1st year" },
                { value: 2, label: "2nd year" },
                { value: 3, label: "3rd year" },
                { value: 4, label: "4th / final year" },
                { value: 5, label: "Already passed out" },
              ]}
            />
            <Radios
              name="college"
              legend="What kind of college?"
              help="This only changes the advice on placements. It never lowers the plan."
              value={p.college}
              onChange={(v) => set("college", v)}
              options={[
                { value: "top", label: "Top college", hint: "IIT, NIT, IIIT, BITS and similar" },
                { value: "mid", label: "Good state / private college" },
                { value: "local", label: "Local / tier-3 college", hint: "Few or no campus drives" },
                { value: "online", label: "Online / open university" },
              ]}
            />
            <Radios
              name="branch"
              legend="Your course"
              value={p.branch}
              onChange={(v) => set("branch", v)}
              options={[
                { value: "cs-it", label: "CS / IT" },
                { value: "other-engg", label: "Other engineering", hint: "ECE, EE, Mechanical, Civil…" },
                { value: "bca-mca", label: "BCA / MCA" },
                { value: "other", label: "BSc / BCom / other" },
              ]}
            />
          </>
        )}

        {step === 1 && (
          <>
            <Slider id="wd" label="Study time on weekdays (per day)" value={p.weekdayHours} min={0} max={6} step={0.5} unit="hours" onChange={(v) => set("weekdayHours", v)} />
            <Slider id="we" label="Study time on weekends (per day)" value={p.weekendHours} min={0} max={10} step={0.5} unit="hours" onChange={(v) => set("weekendHours", v)} />
            <Slider id="mo" label="How many months do you have?" value={p.months} min={3} max={6} step={1} unit="months" onChange={(v) => set("months", v)} />
            <p className={`rounded-xl p-3 text-sm ${tooLittle ? "bg-soft text-warn" : "bg-soft"}`} role="status">
              {tooLittle
                ? "That is under 3 hours a week, which is too little to build a plan around. Please add some time."
                : `About ${weekly} hours a week. We plan with 15% less, because every student misses some days.`}
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset className="mb-6">
              <legend className="mb-1 font-semibold">What do you already know?</legend>
              <p className="mb-3 text-sm text-muted">Be honest. “Comfortable” means you could build something small without a tutorial.</p>
              <div className="space-y-3">
                {(Object.keys(KNOWN_LABELS) as KnownKey[]).map((k) => (
                  <div key={k} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm font-medium">{KNOWN_LABELS[k]}</span>
                    <div role="radiogroup" aria-label={KNOWN_LABELS[k]} className="flex gap-1">
                      {LEVELS.map((l) => (
                        <label key={l.value} className="cursor-pointer">
                          <input
                            type="radio"
                            className="peer sr-only"
                            name={`known-${k}`}
                            checked={p.known[k] === l.value}
                            onChange={() => setP((prev) => ({ ...prev, known: { ...prev.known, [k]: l.value } }))}
                          />
                          <span className="block rounded-lg border border-line px-2.5 py-1 text-xs peer-checked:border-brand peer-checked:bg-brand peer-checked:text-brand-ink peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                            {l.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
            <Radios
              name="device"
              legend="What do you code on?"
              value={p.device}
              onChange={(v) => set("device", v)}
              options={[
                { value: "laptop", label: "Laptop / PC" },
                { value: "phone", label: "Phone only for now" },
              ]}
            />
            <Radios
              name="language"
              legend="Which language do you learn best in?"
              value={p.language}
              onChange={(v) => set("language", v)}
              cols={3}
              options={[
                { value: "hi", label: "Hindi first" },
                { value: "en", label: "English" },
                { value: "any", label: "Either is fine" },
              ]}
            />
            <Radios
              name="style"
              legend="How do you like to learn?"
              value={p.style}
              onChange={(v) => set("style", v)}
              cols={3}
              options={[
                { value: "video", label: "Videos" },
                { value: "text", label: "Reading" },
                { value: "mixed", label: "Mix of both" },
              ]}
            />
          </>
        )}

        {step === 3 && (
          <>
            <Radios
              name="interest"
              legend="What interests you most?"
              value={p.interest}
              onChange={(v) => set("interest", v)}
              options={[
                { value: "web", label: "Building websites & apps", hint: "React, Node, PHP/Laravel" },
                { value: "ai", label: "Building AI apps", hint: "LLMs, RAG, agents (web basics first)" },
                { value: "data", label: "Data & dashboards", hint: "SQL, Python, Power BI" },
                { value: "not-sure", label: "Not sure yet", hint: "We will pick the safest start" },
              ]}
            />
            <p className="-mt-3 mb-6 text-xs text-muted">
              Coming soon: {COMING_SOON.join(", ")}. Not sure about one of these? Pick “Not sure” and start with web: the first
              skills carry over.
            </p>
            <Radios
              name="target"
              legend="What kind of company?"
              value={p.target}
              onChange={(v) => set("target", v)}
              cols={1}
              options={[
                { value: "service", label: "Service companies", hint: "TCS, Infosys, Wipro and similar. Adds aptitude test practice." },
                { value: "product", label: "Product companies & startups", hint: "Skips aptitude practice, focuses on projects and coding." },
                { value: "any", label: "Anywhere that hires me first" },
              ]}
            />
            <Radios
              name="city"
              legend="Which city do you want to work in?"
              value={p.city}
              onChange={(v) => set("city", v)}
              cols={3}
              options={[
                { value: "indore", label: "Indore" },
                { value: "bhopal", label: "Bhopal" },
                { value: "metro", label: "Pune / Hyderabad / Bengaluru / NCR" },
                { value: "remote", label: "Remote" },
                { value: "other", label: "Another city" },
              ]}
            />
            <Radios
              name="goal"
              legend="What are you aiming for first?"
              value={p.goal}
              onChange={(v) => set("goal", v)}
              cols={3}
              options={[
                { value: "job", label: "A full-time job" },
                { value: "internship", label: "An internship" },
                { value: "freelance", label: "Freelance work" },
              ]}
            />
          </>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep(Math.max(0, step - 1))}
          className={`rounded-xl border border-line px-4 py-2 text-sm font-medium ${step === 0 ? "invisible" : ""}`}
        >
          Back
        </button>
        <button
          type="submit"
          disabled={step === 1 && tooLittle}
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-brand-ink hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {last ? "Build my roadmap" : "Next"}
        </button>
      </div>
    </form>
  );
}
