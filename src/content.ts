/**
 * Everything the page says lives here. Edit this file to change the copy.
 * Facts come from Garv's résumé (Dec 2026) and the project repos; keep them that way.
 * Use curly quotes (’ “ ”) and a non-breaking space (\u00a0) between a number and its unit.
 * A word joiner (\u2060) after a hyphen keeps a term like H-1B on one line.
 */

export const site = {
  name: "Garv Shrivastava",
  role: "AI products and B2B platforms",
  email: "garvshrivastava2403@gmail.com",
  /** Prefilled subject line for project emails. */
  enquirySubject: "Project enquiry",
  /** Set to "/Garv_Shrivastava_Resume.pdf" after adding the PDF to /public. It contains a phone number. */
  resumeUrl: null as string | null,
  links: [
    { label: "GitHub", href: "https://github.com/gaarvv" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/gaarvv" },
    { label: "LeetCode", href: "https://leetcode.com/u/gaarvv" },
  ],
  description:
    "Garv Shrivastava builds AI products and B2B platforms. Four of them are live: Offerava, CodeSage, Crochet and PaperMind.",
};

/** The page's one action: an email with the subject already filled in. */
export const enquiryHref = `mailto:${site.email}?subject=${encodeURIComponent(site.enquirySubject)}`;

export const hero = {
  title: "I build AI products and B2B platforms, and I ship them.",
  lead: "By day I build the backend of a B2B marketplace. I’ve also built four products of my own, all live, and I take on freelance and contract work.",
  cta: "See the work",
};

export const work = {
  title: "Built, shipped, live.",
  hintHover: "Each demo plays as it comes into view. Click a project to open it.",
  hintTouch: "Each demo plays as it comes into view. Tap a project to open it.",
};

export type Project = {
  /** Used for the heading's id, and to find the poster and video. */
  id: "offerava" | "codesage" | "crochet" | "papermind";
  name: string;
  /** What it is, in a few words. */
  kind: string;
  what: string;
  /** How it was built, for the one product that gets more room. */
  built?: string;
  stack: string;
  url: string;
  repo: string;
  /** Describes the poster frame, for anyone who can't see it. */
  alt: string;
};

/** In the order Garv asked for. Offerava leads: it's his own product. */
export const projects: Project[] = [
  {
    id: "offerava",
    name: "Offerava",
    kind: "My own product",
    what: "Job matching for international students in the US. It scores open tech jobs against your résumé, shows each company’s record of H-\u20601B approvals, and writes a one-page résumé for the job you pick.",
    built:
      "I built all of it: scrapers for 10+ job sources, the scoring, the AI writer and the checkout. The résumés are typeset by a TeX interpreter I wrote, which runs in the browser.",
    stack: "Python, FastAPI, PostgreSQL",
    url: "https://offerava.vercel.app",
    repo: "https://github.com/gaarvv/offerava",
    alt: "Offerava’s home page: “On OPT? Apply where H-1Bs get approved.” above a company lookup and stamps showing how many new H-1Bs Amazon, Google, Apple and Meta got approved in fiscal 2026.",
  },
  {
    id: "codesage",
    name: "CodeSage",
    kind: "A game that teaches backend",
    what: "You run a railway, and the trains only move when your SQL, Postgres, MongoDB, Node.js or Spring Boot code works. 180 stops in six courses, an arcade, and an AI tutor for when you’re stuck.",
    stack: "Postgres in WebAssembly, a Java interpreter, Web Workers",
    url: "https://codesage-gaarvv.vercel.app",
    repo: "https://github.com/gaarvv/codesage",
    alt: "CodeSage’s home page: “Learn backend by running a railway”, over a train crossing a bridge by the sea.",
  },
  {
    id: "crochet",
    name: "Crochet",
    kind: "An online shop, end to end",
    what: "A working shop for handmade crochet clothing. Buy something as a customer, then switch to the owner’s side and watch the order arrive. It’s a demo, so nothing is sold or shipped.",
    stack: "React, Express, SQLite, Vercel Blob",
    url: "https://the-crochet.vercel.app",
    repo: "https://github.com/gaarvv/Crochet",
    alt: "The Crochet shop’s home page, with handmade crochet clothing for sale.",
  },
  {
    id: "papermind",
    name: "PaperMind",
    kind: "AI answers from your PDFs",
    what: "Ask questions across your PDFs. Every answer links to the lines it came from, highlighted on the original page, and it says so when the answer isn’t there.",
    stack: "Python, FastAPI, LangChain, ChromaDB",
    url: "https://papermind-frontend-orpin.vercel.app",
    repo: "https://github.com/gaarvv/papermind",
    alt: "PaperMind answering a question about a sample PDF, with the cited lines highlighted on the page.",
  },
];

/** Garv's day job. At his request the product isn't named, but the figures are his. */
export const marketplace = {
  name: "B2B marketplace",
  status: "My job as a Software Engineer at Dabhand Solutions",
  what: "I build the backend of a B2B marketplace, mostly the parts that must happen exactly once, and fast.",
  chart: {
    title: "Company listing, median response time",
    before: { label: "Before", ms: 293.6 },
    after: { label: "After", ms: 24.4 },
    note: "12× faster on a 3,000-company benchmark, from composite indexes and reworked queries. Bars are to scale.",
  },
  more: [
    "Escrow payouts of more than ₹3\u00a0crore run exactly once: 0 duplicates when 200 requests tried to pay the same one at the same moment.",
    "Hourly jobs that every server used to repeat now run once, behind a Redis lock.",
    "I designed and shipped Dabhand’s payroll and QR-code attendance, used by 50 employees across 5 departments.",
  ],
  stack: "Java, Spring Boot, PostgreSQL, Redis",
};

export const about = {
  title: "I’m a software engineer in India, and I take on freelance and contract projects.",
  facts: [
    {
      term: "Hire me for",
      detail:
        "AI features that answer from your own data, marketplaces with escrow and payouts, speeding up slow backends, and internal tools",
    },
    { term: "I work in", detail: "Java, Spring Boot, Python, FastAPI, PostgreSQL, MySQL, Redis and Docker" },
    { term: "Now", detail: "Software Engineer at Dabhand Solutions, since July 2026" },
    { term: "Before", detail: "Marketing automation developer intern at Growth Natives, January to May 2026" },
    { term: "Degree", detail: "B.E. in Computer Science and Engineering, Chandigarh University, 2022 to 2026" },
    { term: "Practice", detail: "450+ problems solved on LeetCode and Codeforces" },
  ],
};

export const contact = {
  title: "Tell me what you’re building.",
  lead: "Say what you need and when you need it. I’m on India time, UTC+5:30.",
  colophon: "Set in Geist.",
};
