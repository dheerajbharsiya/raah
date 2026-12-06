# Raah

A free, personalised 6-month roadmap to a first IT job, for college students in tier-2/3 cities of India.

**MVP design:** no database, no login. The student's answers are encoded in the URL (shareable), the plan is
generated on the server by a deterministic planner, and progress ticks live in the browser (`localStorage`).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # planner + content tests (needs Node 22+)
npm run build
```

## Where things live

- `lib/content/skills.ts`: every skill (hours, resources, project, "done when"). **This is the product.**
- `lib/content/tracks.ts`: the tracks and their ordered skills, plus the "ready to apply" checklists
- `lib/content/market.ts`: dated market notes. Update monthly.
- `lib/planner.ts`: pure function `buildPlan(profile, trackId?)`. Tested in `lib/planner.test.ts`.
- `lib/profile.ts`: safe encode/decode of answers (all URL input is validated)
- `app/`: landing, wizard (`/start`), plan (`/plan`)

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. On vercel.com choose **Add New → Project**, import the repo, keep the defaults, and click **Deploy**.
3. No environment variables are needed for the MVP.

Note: Vercel's free Hobby plan is for non-commercial use. If you start charging, move to a paid plan or another host.
