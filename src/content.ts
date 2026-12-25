/**
 * Everything the page says lives here. Edit this file to change the copy.
 * Facts come from Garv's résumé (Dec 2026) and the project repos; keep them that way.
 * Use curly quotes (’ “ ”), the … character, and a non-breaking space (\u00a0)
 * between a number and its unit.
 */

export const site = {
  name: "Garv Shrivastava",
  role: "AI products and B2B platforms",
  email: "garvshrivastava2403@gmail.com",
  /** Prefilled subject line for project emails. */
  enquirySubject: "Project enquiry",
  location: "India",
  /** Set to "/Garv_Shrivastava_Resume.pdf" after adding the PDF to /public. It contains a phone number. */
  resumeUrl: null as string | null,
  links: {
    github: "https://github.com/gaarvv",
    linkedin: "https://www.linkedin.com/in/gaarvv",
    leetcode: "https://leetcode.com/u/gaarvv",
  },
  description:
    "Garv Shrivastava builds AI products and B2B platforms, from the database to the checkout. See Offerava, PaperMind and escrow payouts for a B2B marketplace.",
};

/** The page's one action: an email with the subject already filled in. */
export const enquiryHref = `mailto:${site.email}?subject=${encodeURIComponent(site.enquirySubject)}`;

export const hero = {
  intro: "Developer for AI products and B2B platforms.",
  sub: "From the database to the checkout.",
  aside: ["Freelance and contract work", "India, IST (UTC+5:30)"],
  action: "Start a project",
  secondary: "See what I build",
};

/** The big statement under the hero. It lights up word by word. */
export const statement =
  "I build AI products and B2B platforms end to end, and I’m at my best where mistakes are expensive: payouts that must run once, answers that must cite a source.";

/** Headline numbers from the Dabhand work. `count` animates from zero; the text around it stays put. */
export const metrics = [
  { before: "₹", count: 3, after: " Cr+", label: "in escrow payouts processed on Erovians, a B2B marketplace" },
  { before: "", count: 0, after: "", label: "duplicate payouts in a 200-attempt concurrency test" },
  { before: "", count: 12, after: "×", label: "faster company listing: 293.6\u00a0ms down to 24.4\u00a0ms at the median" },
  { before: "", count: 50, after: "", label: "employees on the payroll and QR attendance I built" },
];

/** A sentence with links in it: each part is plain text, or a link to proof further down the page. */
export type Part = string | { text: string; href: string };

export type Service = {
  name: string;
  what: string;
  proof: Part[];
};

export const services = {
  title: "What I can build for you",
  intro: "I take on freelance and contract projects. Every claim here links to the work behind it.",
  items: [
    {
      name: "AI products",
      what: "Chat, search and writing features on language models that answer from your own data, and say so when they can’t.",
      proof: [
        { text: "PaperMind", href: "#papermind" },
        " answers only from your PDFs and cites the page. ",
        { text: "Offerava", href: "#offerava" },
        "’s résumé writer falls back to fixed rules when the model fails.",
      ],
    },
    {
      name: "B2B platforms and marketplaces",
      what: "Company accounts, listings, escrow and payouts, built so that money moves once and accounts stay with their owners.",
      proof: [
        "At ",
        { text: "Erovians", href: "#work" },
        ", a B2B marketplace, I built escrow payout processing for more than ₹3\u00a0crore, with 0 duplicates in a 200-attempt concurrency test.",
      ],
    },
    {
      name: "New products, end to end",
      what: "From the first database table to the checkout page, with the data pipelines, AI and payments in between.",
      proof: [
        "I’m the only developer on ",
        { text: "Offerava", href: "#offerava" },
        ": scrapers for 10+ job sources, ranking, an AI writer and checkout, and it’s live.",
      ],
    },
    {
      name: "Faster, safer backends",
      what: "Slow endpoints and jobs that run twice, measured first, then fixed and covered by tests.",
      proof: [
        "A company listing at ",
        { text: "Erovians", href: "#work" },
        " went from 293.6\u00a0ms to 24.4\u00a0ms at the median, 12× faster.",
      ],
    },
    {
      name: "Internal tools",
      what: "Back-office software for the team that runs your business, from payroll to attendance.",
      proof: [
        "Payroll and attendance by QR code for ",
        { text: "Dabhand’s internal ERP", href: "#work" },
        ", used by 50 employees across 5 departments.",
      ],
    },
  ] satisfies Service[],
};

export type Fix = {
  area: string;
  problem: string;
  change: string;
  result: string;
  /** Exact words from `result` to highlight. Use on one row only, and keep it short. */
  highlight?: string;
};

export type FixGroup = {
  product: string;
  kind: string;
  url: string;
  host: string;
  fixes: Fix[];
};

export const dabhand = {
  company: "Dabhand Solutions",
  role: "Software engineer",
  dates: "Jul 2026 – present",
  stack: "Java, Spring Boot, PostgreSQL, Redis",
  intro:
    "I work on Erovians, a B2B marketplace, and on its social platform. Most of the work is making sure something that must happen once happens exactly once, and fast.",
  groups: [
    {
      product: "Erovians",
      kind: "B2B marketplace",
      url: "https://erovians.com",
      host: "erovians.com",
      fixes: [
        {
          area: "Escrow payouts",
          problem: "Overlapping requests could release the same payout twice.",
          change: "Every payout moves through atomic state transitions, so only one request can claim it.",
          result: "0 duplicate payouts in a 200-attempt concurrency test, on more than ₹3\u00a0crore of payouts.",
          highlight: "0 duplicate payouts",
        },
        {
          area: "Google sign-up",
          problem: "The sign-up flow trusted the identity the browser sent, so anyone could claim any account.",
          change: "Identity now comes only from Google’s OAuth token, verified on the server.",
          result: "The unauthenticated path to other people’s accounts is closed.",
        },
        {
          area: "Company listings",
          problem: "The listing took 293.6\u00a0ms at the median.",
          change: "Composite indexes, and queries reworked against their query plans.",
          result: "24.4\u00a0ms median on a 3,000-company benchmark: 12× faster.",
        },
      ],
    },
    {
      product: "Erovians Social",
      kind: "social platform",
      url: "https://social.erovians.com",
      host: "social.erovians.com",
      fixes: [
        {
          area: "Scheduled jobs",
          problem: "Hourly suspension jobs ran on every app instance, and several did the same work.",
          change: "One leader-elected scheduler, guarded by a Redis distributed lock.",
          result: "Each job runs once across instances, checked by concurrent-claim regression tests.",
        },
        {
          area: "Reactivation",
          problem: "Reactivating an account brought back posts that had been removed for other reasons.",
          change: "Reactivation restores only what its own deactivation hid.",
          result: "Removed posts stay removed.",
        },
        {
          area: "Video backfill",
          problem: "Video records in production needed their media type corrected.",
          change: "A backfill pipeline with a dry-run mode and a separate, explicit apply.",
          result: "Every correction is reviewed as a diff before anything is written.",
        },
      ],
    },
  ] satisfies FixGroup[],
  also: "For Dabhand’s internal ERP I designed and shipped payroll and attendance by QR code, used by 50 employees across 5 departments.",
};

export const offerava = {
  name: "Offerava",
  url: "https://offerava.vercel.app",
  host: "offerava.vercel.app",
  repo: "https://github.com/gaarvv/offerava",
  lead: "A live job-matching platform for international students in the US. It ranks open tech jobs against your résumé, shows each company’s record of H-1B approvals, and writes a one-page résumé for the job you pick without inventing anything. I built all of it, from the scrapers to the payments.",
  homeAlt:
    "Offerava’s home page: “On OPT? Apply where H-1Bs get approved.” above job cards that orbit a résumé, each with its match score.",
  score: {
    alt: "A score card for a Technical Business Analyst opening: 63 now, 78 after a rewrite, split into skills, job title, experience and résumé basics.",
    caption:
      "Every job gets a score out of 100, split into parts you can check. Shown: a live opening scored against a sample résumé.",
  },
  resume: {
    alt: "A one-page résumé typeset in LaTeX style, filled exactly to the bottom of the page.",
    caption:
      "Résumés are typeset by a TeX interpreter I wrote that runs in the browser and tunes the spacing until the page is exactly full. Shown: a sample for a fictional graduate.",
  },
  notes: [
    "Listings come from 10+ job sources, including about 300 company boards, on a daily refresh. If a sync fails halfway, a transaction keeps the live listings from being deleted.",
    "A full refresh outlasts Vercel’s 300-second function limit, so it runs in GitHub Actions twice a day and writes straight to Postgres.",
    "The AI résumé writer sits behind a deterministic rule-based fallback. Checkout runs on Dodo Payments, with orders created and signatures verified on the server.",
    "LinkedIn scraping stays off on the public site, because LinkedIn’s terms forbid it.",
  ],
  stack: "Python, FastAPI, PostgreSQL, Dodo Payments, Vercel, GitHub Actions",
};

export const papermind = {
  name: "PaperMind",
  repo: "https://github.com/gaarvv/papermind",
  /** Set when the public front end’s address is confirmed. */
  url: null as string | null,
  lead: "Ask questions across several PDFs at once. Answers come only from your documents, and each one cites the file and page it came from.",
  refusal: "I couldn’t find this in the uploaded documents.",
  refusalNote:
    "PaperMind’s reply when the answer isn’t in your files. The sentence is written into its instructions word for word, so the model says so instead of guessing.",
  how: "Uploaded PDFs are split into chunks with LangChain’s text splitter, embedded with all-MiniLM-L6-v2 and stored in ChromaDB. Each question pulls the 5 closest passages, and Llama 3.1 8B on Groq answers from those alone.",
  stack: "Python, FastAPI, LangChain, ChromaDB, Groq",
};

export const smallerBuilds = [
  {
    name: "CodeSage",
    repo: "https://github.com/gaarvv/codesage",
    summary:
      "Paste code and get a review back: a score out of 10, each bug with its line, severity and fix, and the time and space complexity. It also explains code and converts it between languages.",
    stack: "FastAPI, Groq, React",
  },
];

export const about = {
  paragraphs: [
    "I’m a backend engineer in India. At Dabhand Solutions I work in Java and Spring Boot, on PostgreSQL and Redis. The work I like best has a clear right answer: a payout that happens once, a job that runs once, a listing that answers in 24.4\u00a0ms.",
    "Outside Dabhand I take on freelance and contract projects, and I build my own products in Python. Offerava and PaperMind are both live, and both show their work instead of making things up.",
  ],
  education: {
    school: "Chandigarh University",
    degree: "B.E. in Computer Science and Engineering",
    dates: "2022 – 2026",
  },
  earlier: {
    company: "Growth Natives",
    role: "Marketing automation developer intern",
    dates: "Jan – May 2026",
    summary:
      "Built 50+ responsive email templates and landing pages from a library of 100+ reusable components, and checked each one in 15+ email clients with Email on Acid before it went out.",
  },
  practice: "450+ data structures and algorithms problems solved on LeetCode and Codeforces.",
  skills: [
    { group: "Languages", items: "Java, SQL, Python" },
    { group: "Backend", items: "Spring Boot, Spring MVC, JPA and Hibernate, FastAPI, REST APIs" },
    { group: "Data", items: "PostgreSQL, MySQL, Redis, indexing and query tuning" },
    { group: "Tools", items: "Docker, Maven, Git, Postman" },
    { group: "Concepts", items: "Concurrency control, distributed locking, idempotency, caching, LLM integration" },
  ],
};

export const contact = {
  label: "Have a project in mind?",
  title: "Tell me what you’re building.",
  lead: "Email me what you need and when you need it. I take on freelance and contract projects, and I work from India on IST (UTC+5:30).",
  colophon:
    "Every number on this page comes from my résumé or the projects’ own code. Set in Archivo. The particles and the liquid are WebGL, written for this site. The menu and the typed reply are adapted from React Bits.",
};
