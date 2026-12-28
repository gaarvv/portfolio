/**
 * Everything the page says lives here. Edit this file to change the copy.
 * Facts come from Garv's résumé (Dec 2026) and the project repos; keep them that way.
 * Use curly quotes (’ “ ”) and a non-breaking space (\u00a0) between a number and its unit.
 * A word joiner (\u2060) after a hyphen keeps a term like H-1B on one line.
 */

export const site = {
  name: "Garv Shrivastava",
  /** The wordmark: "© Built by Garv", which rolls over to the full name on hover. */
  short: "Garv",
  /** The page's title in search results and tabs: under 60 characters, so it isn't cut off. */
  title: "Garv Shrivastava: Freelance Software Engineer, AI and B2B",
  email: "garvshrivastava2403@gmail.com",
  /** Prefilled subject line for project emails. */
  enquirySubject: "Project enquiry",
  /** Set to "/Garv_Shrivastava_Resume.pdf" after adding the PDF to /public. It contains a phone number. */
  resumeUrl: null as string | null,
  /** Garv's time zone, for the clock in the footer. */
  timeZone: "Asia/Kolkata",
  links: [
    { label: "GitHub", href: "https://github.com/gaarvv" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/gaarvv" },
    { label: "LeetCode", href: "https://leetcode.com/u/gaarvv" },
  ],
  /** The summary under the title in search results: under 160 characters. */
  description:
    "Garv Shrivastava is a freelance software engineer in India who builds AI products and B2B platforms in Java, Spring Boot, Python and FastAPI. Four are live.",
};

/** The page's one action: an email with the subject already filled in. */
export const enquiryHref = `mailto:${site.email}?subject=${encodeURIComponent(site.enquirySubject)}`;

export const nav = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

/** Shown one after another while the page opens, once a visit. */
export const greetings = ["Hello", "नमस्ते", "Bonjour", "Hola", "Ciao", "Olá", "こんにちは", "Hallo", "Hello"];

export const hero = {
  /** Beside the globe, a phrase a line. */
  located: ["Located", "in India"],
  role: ["Freelance", "Software Engineer"],
};

export const intro = {
  statement:
    "I build AI products and B2B platforms, and I ship them. Four of my own are live, and by day I build the backend of a B2B marketplace.",
  aside:
    "From the database to the AI model, in Java, Spring Boot, Python and FastAPI. I take on freelance and contract work, on India time.",
  button: "About me",
};

export type Project = {
  /** Used for keys, and to find the poster and video. */
  id: "offerava" | "codesage" | "crochet" | "papermind";
  name: string;
  /** What it is, in a few words: the right-hand column of the list. */
  kind: string;
  what: string;
  stack: string;
  url: string;
  repo: string;
  /** Describes the poster frame, for anyone who can't see it. */
  alt: string;
  /** The preview's backdrop, picked from the product's own colours. */
  tint: string;
};

export const work = {
  title: "Recent work",
  more: "More on GitHub",
};

/** In the order Garv asked for. Offerava leads: it's his own product. */
export const projects: Project[] = [
  {
    id: "offerava",
    name: "Offerava",
    kind: "My own product",
    what: "Job matching for international students in the US. It scores open tech jobs against your résumé, shows each company’s record of H-\u20601B approvals, and writes a one-page résumé for the job you pick.",
    stack: "Python, FastAPI, PostgreSQL",
    url: "https://offerava.vercel.app",
    repo: "https://github.com/gaarvv/offerava",
    alt: "Offerava’s home page: “On OPT? Apply where H-1Bs get approved.” above a company lookup and stamps showing how many new H-1Bs Amazon, Google, Apple and Meta got approved in fiscal 2026.",
    tint: "#f3d6df",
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
    tint: "#cfe5e3",
  },
  {
    id: "crochet",
    name: "Crochet",
    kind: "An online shop, end to end",
    what: "A working shop for handmade crochet clothing. Buy something as a customer, then switch to the owner’s side and watch the order arrive. It’s a demo, so nothing is sold or shipped.",
    stack: "React, Express, SQLite, Vercel Blob",
    url: "https://the-crochet.vercel.app",
    repo: "https://github.com/gaarvv/Crochet",
    alt: "Crochet’s landing page: “crochet designer” in pink pixel letters above a field of pixel flowers, with a Try demo button.",
    tint: "#e7dcf0",
  },
  {
    id: "papermind",
    name: "PaperMind",
    kind: "AI answers from your PDFs",
    what: "Ask questions across your PDFs. Every answer links to the lines it came from, highlighted on the original page, and it says so when the answer isn’t there.",
    stack: "Python, FastAPI, LangChain, ChromaDB",
    url: "https://papermind-frontend-orpin.vercel.app",
    repo: "https://github.com/gaarvv/papermind",
    alt: "PaperMind’s home page: “Ask your PDFs a question. See the lines that answer it.”, beside a sample page with the answering lines highlighted.",
    tint: "#e9e4d8",
  },
];

/**
 * What Garv can be hired for, each with its proof. The marketplace is his day
 * job: at his request it isn't named, but the figures are his.
 */
export const services = {
  title: "I can help you with",
  items: [
    {
      name: "AI products",
      detail:
        "Chat, search and writing features that answer from your own data, and say so when they can’t. PaperMind highlights the exact lines each answer came from, on the original page.",
    },
    {
      name: "B2B platforms",
      detail:
        "Marketplaces, escrow and payouts, payroll and internal tools. At my day job, more than ₹3\u00a0crore in escrow payouts run exactly once: 0 duplicates when 200 requests tried to pay the same one at the same moment.",
    },
    {
      name: "Fast, dependable backends",
      detail:
        "I find what’s slow and fix it. A marketplace’s company listing went from 293.6\u00a0ms to 24.4\u00a0ms, 12× faster, after composite indexes and reworked queries. Hourly jobs that every server repeated now run once, behind a Redis lock.",
    },
  ],
};

export const about = {
  title: "About me",
  lead: "I’m a Software Engineer at Dabhand Solutions in India, on the backend of a B2B marketplace. I also shipped the company’s payroll and QR-code attendance, used by 50 employees.",
  facts: [
    { term: "I work in", detail: "Java, Spring Boot, Python, FastAPI, PostgreSQL, MySQL, Redis and Docker" },
    { term: "Now", detail: "Software Engineer at Dabhand Solutions, since July 2026" },
    { term: "Before", detail: "Marketing automation developer intern at Growth Natives, January to May 2026" },
    { term: "Degree", detail: "B.E. in Computer Science and Engineering, Chandigarh University, 2022 to 2026" },
    { term: "Practice", detail: "450+ problems solved on LeetCode and Codeforces" },
  ],
};

export const contact = {
  title: ["Let’s work", "together"],
  button: "Get in touch",
  copy: "Copy the address",
  time: "Local time",
  socials: "Socials",
  colophon: "Set in Geist.",
};

export const menu = {
  open: "Menu",
  close: "Close",
  navigation: "Navigation",
  socials: "Socials",
};
