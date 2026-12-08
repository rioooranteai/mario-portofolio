import type { Metadata } from "next";
import { DM_Sans, Syne } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

// Fonts are downloaded at build time and served from this site, so the first
// paint no longer waits on stylesheets from two other servers.
const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  display: "swap",
  variable: "--font-syne",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-dm-sans",
});

// Clash Display (Fontshare, ITF Free Font License). Fontshare only ships it
// up to 700, which is what the 800 in the CSS has always rendered as.
const clash = localFont({
  src: "./fonts/ClashDisplay-Bold.woff2",
  weight: "700",
  display: "swap",
  variable: "--font-clash",
  adjustFontFallback: "Arial",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Mario Valerian Rante Ta'dung — AI Engineer",
  description: "AI Engineer building LLM apps, RAG pipelines, and agentic systems. Projects include ArgosAI, Pemini, and ValeMart.",
  openGraph: {
    title: "Mario Valerian Rante Ta'dung — AI Engineer",
    description: "LLM apps, RAG, and agentic systems.",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${dmSans.variable} ${clash.variable}`}
    >
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
