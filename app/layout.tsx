import type { Metadata, Viewport } from "next";
import { Google_Sans, JetBrains_Mono, Plus_Jakarta_Sans, Roboto } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Curtain } from "@/components/Curtain";
import { Dock } from "@/components/Dock";
import { Header } from "@/components/Header";
import { Motion } from "@/components/Motion";
import { site } from "@/lib/site";
import "./globals.css";
import "./home.css";
import "./motion.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: "500", variable: "--mono", display: "swap", preload: false });
/** Only for the search page the opening rebuilds. */
const goo = Google_Sans({ subsets: ["latin"], variable: "--goo", display: "swap", adjustFontFallback: false });
const rob = Roboto({ subsets: ["latin"], variable: "--rob", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "SEO Agency in Limassol, Cyprus for Google and AI | Visible", template: "%s | Visible" },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 } },
};
export const viewport: Viewport = { themeColor: "#0A0D10" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${goo.variable} ${rob.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Curtain />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Dock />
        <Motion />
      </body>
    </html>
  );
}
