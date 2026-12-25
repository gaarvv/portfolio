/**
 * Everything the page says lives here. Edit this file to change the copy.
 * Facts come from Garv's résumé (Dec 2026) and the project repos; keep them that way.
 * Use curly quotes (’ “ ”) and a non-breaking space (\u00a0) between a number and its unit.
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
    "Garv Shrivastava builds AI products and B2B platforms where mistakes are expensive: payouts that run once, and answers that cite their source.",
};

/** The page's one action: an email with the subject already filled in. */
export const enquiryHref = `mailto:${site.email}?subject=${encodeURIComponent(site.enquirySubject)}`;

export const hero = {
  title: "I build AI products and B2B platforms where mistakes are expensive.",
  demo: {
    title: "Try to pay this twice.",
    pay: "Pay",
    payAgain: "Pay again",
    batch: "Send 200 at once",
    reset: "Reset",
    note: "It’s a demo, so no money moves. The same rule guards escrow payouts on a B2B marketplace I work on: more than ₹3\u00a0crore, with 0 duplicates in a 200-attempt concurrency test.",
  },
};

export const offerava = {
  name: "Offerava",
  status: "My own product, live now",
  url: "https://offerava.vercel.app",
  repo: "https://github.com/gaarvv/offerava",
  what: "Job matching for international students in the US. It scores open tech jobs against your résumé, shows each company’s record of H-1B approvals, and writes a one-page résumé for the job you pick.",
  built:
    "I built all of it: scrapers for 10+ job sources, the scoring, the AI writer and the checkout. The résumés are typeset by a TeX interpreter I wrote, which runs in the browser.",
  homeAlt:
    "Offerava’s home page: “On OPT? Apply where H-1Bs get approved.” above job cards that orbit a résumé, each with its match score.",
  score: {
    alt: "A score card for a Technical Business Analyst opening: 63 now, 78 after a rewrite, split into skills, job title, experience and résumé basics.",
    caption: "A score you can check, part by part",
  },
  resume: {
    alt: "A one-page résumé typeset in LaTeX style, filled exactly to the bottom of the page.",
    caption: "A sample résumé, set to fill one page",
  },
  stack: "Python, FastAPI, PostgreSQL",
};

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
    "Hourly jobs that every server used to repeat now run once, behind a Redis lock.",
    "I designed and shipped Dabhand’s payroll and QR-code attendance, used by 50 employees across 5 departments.",
  ],
  stack: "Java, Spring Boot, PostgreSQL, Redis",
};

export const papermind = {
  name: "PaperMind",
  status: "My own product",
  repo: "https://github.com/gaarvv/papermind",
  /** Set when the public front end’s address is confirmed. */
  url: null as string | null,
  refusal: "I couldn’t find this in the uploaded documents.",
  what: "Ask questions across several PDFs at once. Answers come only from your files, and each one names the file and page. When the answer isn’t there, it says so in exactly those words instead of guessing.",
  stack: "Python, FastAPI, LangChain, ChromaDB",
};

export const codesage = {
  name: "CodeSage",
  repo: "https://github.com/gaarvv/codesage",
  what: "reviews pasted code: a score, each bug with its line and a fix, and the time and space complexity.",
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
  colophon: "Set in Prata and Anek Latin.",
};
