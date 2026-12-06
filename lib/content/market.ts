// Market notes shown on the plan page. Keep these honest and dated.
// "confidence" tells the student how much to trust each line.

export const MARKET_AS_OF = "December 2026";

export interface MarketNote {
  demand: "high" | "medium" | "watch";
  note: string;
  confidence: "medium" | "low";
}

export const TRACK_MARKET: Record<string, MarketNote> = {
  "fullstack-js": {
    demand: "high",
    note: "The largest pool of fresher openings in agencies and startups, so also the most competition. Live projects are what separate applicants.",
    confidence: "medium",
  },
  "ai-apps": {
    demand: "medium",
    note: "GenAI/LLM skills are the fastest-growing demand in recent India job data, but very few fresher roles are 'AI only'. Most want a developer who can add AI to an app. Build the web basics first.",
    confidence: "medium",
  },
  "php-laravel": {
    demand: "medium",
    note: "Steady demand at local agencies and small product companies, with fewer openings at large firms. Often the quickest first job if you already know PHP. Add JavaScript later to widen your options.",
    confidence: "low",
  },
  "data-analyst": {
    demand: "medium",
    note: "SQL, Excel and a BI tool (Power BI/Tableau) are the realistic entry ticket. AI tools are changing junior analyst work, so a visible portfolio matters more than certificates.",
    confidence: "low",
  },
};

export const CITY_MARKET: Record<string, { label: string; note: string }> = {
  indore: {
    label: "Indore",
    note: "Indore is Madhya Pradesh's main IT hub, with large IT services firms, many web and app agencies, and a growing startup scene. Salary data is thin, so check live listings for your skills before you plan around a number.",
  },
  bhopal: {
    label: "Bhopal",
    note: "A smaller local market than Indore. Applying to Indore, remote and off-campus openings widens your options a lot.",
  },
  metro: {
    label: "Pune / Hyderabad / Bengaluru / NCR",
    note: "More openings and higher pay, but also more competition and higher living costs. Many companies hire freshers through off-campus drives and referrals.",
  },
  remote: {
    label: "Remote",
    note: "Remote roles for pure freshers are rare and competitive. Treat them as a bonus while you apply for on-site and hybrid roles.",
  },
  other: {
    label: "Your city",
    note: "Search 'your skill + your city' on LinkedIn and Naukri to see what is actually open near you. Also apply to nearby hubs and remote roles.",
  },
};

export const SOURCES: { title: string; url: string }[] = [
  {
    title: "foundit Insights Tracker, July 2026",
    url: "https://www.foundit.in/career-advice/foundit-insights-tracker-july-2026/",
  },
  {
    title: "YourStory: AI, cloud and cybersecurity driving IT jobs demand",
    url: "https://www.yourstory.com/2026/05/ai-cloud-and-cybersecurity-driving-it-jobs-demand-says-foundit-report",
  },
  {
    title: "Careers360: AI, data and digital skills drive fresher hiring",
    url: "https://news.careers360.com/ai-data-digital-skills-fresher-hiring-degree-screening-proof-of-work-adaptability-teamlease-edtech-report-india/amp",
  },
  {
    title: "Business Today: India's fresher hiring is no longer just an IT story",
    url: "https://www.businesstoday.in/jobs/story/ai-gccs-and-a-changing-job-market-indias-fresher-hiring-is-no-longer-just-an-it-story-whos-driving-the-shift-547654-2026-08-06",
  },
];
