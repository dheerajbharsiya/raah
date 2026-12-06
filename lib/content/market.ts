// Market notes shown on the site.
// RULE: only state a figure if it appears in a source listed below, and cite it.
// Anything we could not verify goes in `gap`, never in `note`.

export const MARKET_AS_OF = "December 2026";

export interface Source {
  id: string;
  publisher: string;
  title: string;
  date?: string;
  url: string;
}

export const SOURCES: Source[] = [
  {
    id: "bt",
    publisher: "Business Today",
    title: "AI, GCCs and a changing job market: India’s fresher hiring is no longer just an IT story",
    date: "6 Aug 2026",
    url: "https://www.businesstoday.in/jobs/story/ai-gccs-and-a-changing-job-market-indias-fresher-hiring-is-no-longer-just-an-it-story-whos-driving-the-shift-547654-2026-08-06",
  },
  {
    id: "ys",
    publisher: "YourStory",
    title: "AI, cloud and cybersecurity driving IT jobs demand, says foundit report",
    date: "7 May 2026",
    url: "https://www.yourstory.com/2026/05/ai-cloud-and-cybersecurity-driving-it-jobs-demand-says-foundit-report",
  },
  {
    id: "c360",
    publisher: "Careers360",
    title: "AI, data and digital skills drive fresher hiring as employers move beyond degree-based recruitment",
    url: "https://news.careers360.com/ai-data-digital-skills-fresher-hiring-degree-screening-proof-of-work-adaptability-teamlease-edtech-report-india",
  },
  {
    id: "bs",
    publisher: "Business Standard",
    title: "Software exports from MP’s four IT SEZs jump 66% to Rs 2,926 crore in FY23",
    date: "12 Apr 2023",
    url: "https://business-standard.com/amp/economy/news/software-exports-from-mp-s-four-it-sezs-jump-66-to-rs-2-926-crore-in-fy23-123041200866_1.html",
  },
  {
    id: "fpj",
    publisher: "Free Press Journal",
    title: "MPIDC Developing Mega IT Parks Worth ₹441 Crore In Indore",
    date: "26 May 2026",
    url: "https://www.freepressjournal.in/indore/mpidc-developing-mega-it-parks-worth-441-crore-in-indore",
  },
];

export interface MarketNote {
  /** Statements that are backed by the cited sources. */
  note: string;
  cites: string[];
  /** What we could not verify. Shown to students so they know to check. */
  gap: string;
}

export const TRACK_MARKET: Record<string, MarketNote> = {
  "fullstack-js": {
    note: "Public reports say employers increasingly screen freshers on projects and portfolios, and nearly six in ten fresher postings prefer or require internship experience. So ship projects and look for an internship alongside your learning.",
    cites: ["c360", "bt"],
    gap: "We could not verify how many fresher web-developer openings exist. Search live listings (for example “React developer fresher” plus your city) before you commit.",
  },
  "ai-apps": {
    note: "Generative AI/LLM is the fastest-growing skill area in foundit’s May 2026 report (+26% year on year). But AI-led roles are still only about 4% of fresher hiring, and over half of those are in AI operations (data analysis, prompt engineering, AI operations and testing) rather than building models. That is why this track builds web basics first.",
    cites: ["ys", "bt"],
    gap: "We could not verify how many fresher roles ask for RAG or agent skills specifically.",
  },
  "php-laravel": {
    note: "This track is suggested because it reuses the PHP you already know, not because of a market figure.",
    cites: [],
    gap: "We found no verified data on PHP/Laravel fresher demand. Check live listings in your city, and use the optional JavaScript steps at the end to widen your options.",
  },
  "data-analyst": {
    note: "A report covered by Careers360 lists data intelligence among the skills employers prioritise in freshers, and Business Today notes that data analysis is part of the AI-operations roles that make up over half of AI-led fresher openings.",
    cites: ["c360", "bt"],
    gap: "We could not verify how many junior analyst openings exist. Check live listings.",
  },
};

const TIER2 =
  "foundit’s May 2026 report expects Tier-II cities to account for close to 40% of additional IT hiring.";

export const CITY_MARKET: Record<string, { label: string; note: string; cites: string[] }> = {
  indore: {
    label: "Indore",
    note: `Indore has IT SEZ units of TCS, Infosys and Impetus, plus the Crystal IT Park SEZ. Software exports from the city’s four IT SEZs rose 66% to ₹2,925.60 crore in FY23. The state agency MPIDC is building two new IT parks (IT Park-3, near Crystal IT Park, and IT Park-4), expected to be ready around the end of 2026, with about 16,500 jobs expected (a projection, not a promise). ${TIER2} We found no verified fresher salary data for Indore, so check live listings.`,
    cites: ["bs", "fpj", "ys"],
  },
  bhopal: {
    label: "Bhopal",
    note: `We found no verified hiring data for Bhopal. Check live listings there and in nearby hubs such as Indore, and apply off-campus. ${TIER2}`,
    cites: ["ys"],
  },
  metro: {
    label: "Pune / Hyderabad / Bengaluru / NCR",
    note: "In foundit’s July 2026 tracker, Delhi NCR had 19% of fresher hiring, Bengaluru, Mumbai and Pune 14% each, Hyderabad 11% and Chennai 9%. Many companies hire freshers through off-campus drives and referrals, so build a network early.",
    cites: ["bt"],
  },
  remote: {
    label: "Remote",
    note: "We found no verified data on remote roles for freshers. Treat remote as a bonus, and also apply to on-site and hybrid roles.",
    cites: [],
  },
  other: {
    label: "Your city",
    note: `Search “your skill + your city” on LinkedIn and Naukri to see what is open near you, and also apply to nearby hubs. ${TIER2}`,
    cites: ["ys"],
  },
};
