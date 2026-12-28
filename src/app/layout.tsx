import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content";
import { siteUrl } from "@/lib/url";
import "./globals.css";

const { title, description } = site;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  authors: [{ name: site.name, url: "/" }],
  creator: site.name,
  alternates: { canonical: "/" },
  // Search engines may show a large preview of the photo and a full snippet.
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    siteName: site.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#585855",
  colorScheme: "light",
  viewportFit: "cover",
};

/**
 * Before the first paint: `js` lets parts that need scripts hide without them,
 * and `greeted` skips the opening greeting after the first page view of a visit.
 */
const boot = `(function(d){d.classList.add("js");try{if(sessionStorage.getItem("greeted"))d.classList.add("greeted");else sessionStorage.setItem("greeted","1")}catch(e){}})(document.documentElement)`;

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
