import type { Metadata } from "next";
import { Noto_Naskh_Arabic, Source_Serif_4 } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { DraftBanner } from "@/components/DraftBanner";
import { FirstLoad } from "@/components/FirstLoad";
import { Logo } from "@/components/Icon";
import { BACK } from "@/components/PageTransition";
import { RegisterSW } from "@/components/RegisterSW";
import { SiteFooter } from "@/components/SiteFooter";
import { showDrafts } from "@/lib/site";
import "./globals.css";

// Hadith Arabic is set in the KFGQPC Uthmanic Script (Hafs) typeface, self-hosted.
// It is a Qur'an font: it draws some punctuation (the Arabic comma ، , semicolon ؛ ,
// question mark ؟ and others) as Qur'anic marks, so those code points are left out
// of its unicode-range and fall through to Noto Naskh Arabic.
const uthmanic = localFont({
  src: "./fonts/kfgqpc-uthmanic-hafs.otf",
  variable: "--font-arabic",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0600-060B, U+060D-061A, U+061C-061E, U+0620-0669, U+066E-06D3, U+06D5-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF",
    },
  ],
});

// Fallback for characters the Uthmanic font does not cover (punctuation and the like).
const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic-fallback",
  display: "swap",
});

// Display serif for page titles only; everything else stays in the system font.
const display = Source_Serif_4({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sunnahcoach.com"),
  title: { default: "Sunnah Coach", template: "%s · Sunnah Coach" },
  description:
    "How a Muslim lives by the sunnah of the Prophet Muhammad ﷺ at each stage of life, with every practice backed by a hadith from sunnah.com.",
  // Draft previews must never be indexed.
  ...(showDrafts ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${uthmanic.variable} ${naskh.variable} ${display.variable}`}>
      <body>
        <DraftBanner />
        <Backdrop />
        <header className="site-header">
          <div className="site-header-inner">
            <Link className="brand" href="/" transitionTypes={BACK}>
              <Logo className="brand-mark" />
              Sunnah Coach
            </Link>
            <Link className="site-header-link" href="/about">
              About
            </Link>
          </div>
        </header>
        {children}
        <SiteFooter />
        <FirstLoad />
        {process.env.NODE_ENV === "production" && !showDrafts && <RegisterSW />}
      </body>
    </html>
  );
}
