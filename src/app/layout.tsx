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
  themeColor: "#05060a",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Geist, one variable font for every weight, sets all the type.
  return (
    <html lang="en-IN" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so parts that need scripts can be hidden without them,
            and so a visitor who paused the motion last time gets no entrance either. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("js");try{if(localStorage.getItem("motion")==="still")document.documentElement.classList.add("still")}catch(e){}`,
          }}
        />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics: cookieless page-view counts, served from this site. */}
        <Analytics />
      </body>
    </html>
  );
}
