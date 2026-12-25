import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content";
import "./globals.css";

/** Prata is for headings, Anek Latin for everything else. Both are trimmed to the characters the page can use. */
const prata = localFont({
  src: "../fonts/prata.woff2",
  weight: "400",
  variable: "--font-prata",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const anek = localFont({
  src: "../fonts/anek-latin.woff2",
  weight: "400 700",
  variable: "--font-anek",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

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
  themeColor: "#0a0a0b",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${prata.variable} ${anek.variable}`} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so parts that need scripts can be hidden without them. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics: cookieless page-view counts, served from this site. */}
        <Analytics />
      </body>
    </html>
  );
}
