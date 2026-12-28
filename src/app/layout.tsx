import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content";
import "./globals.css";

const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const title = `${site.name}, ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title,
    description: site.description,
    siteName: site.name,
  },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#727677",
  colorScheme: "light",
  viewportFit: "cover",
};

/**
 * Before the first paint: `js` lets parts that need scripts hide without them,
 * `still` remembers a visitor who paused the motion, and `greeted` skips the
 * opening greeting after the first page view of a visit.
 */
const boot = `(function(d){d.classList.add("js");try{if(localStorage.getItem("motion")==="still")d.classList.add("still");if(sessionStorage.getItem("greeted"))d.classList.add("greeted");else sessionStorage.setItem("greeted","1")}catch(e){}})(document.documentElement)`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Geist, one variable font for every weight, sets all the type.
  return (
    <html lang="en-IN" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics: cookieless page-view counts, served from this site. */}
        <Analytics />
      </body>
    </html>
  );
}
