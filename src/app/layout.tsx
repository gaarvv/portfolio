import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content";
import "./globals.css";

/**
 * Both typefaces come from Indian foundries and are trimmed to the characters
 * the page can use. Rozha One is the fat, high-contrast face for anything big.
 */
const rozha = localFont({
  src: "../fonts/rozha-one.woff2",
  weight: "400",
  variable: "--font-rozha",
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
  themeColor: "#04332a",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${rozha.variable} ${anek.variable}`} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so parts that need scripts can be hidden without them. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
