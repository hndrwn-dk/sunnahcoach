import type { Metadata } from "next";
import { Noto_Naskh_Arabic } from "next/font/google";
import Link from "next/link";
import { DraftBanner } from "@/components/DraftBanner";
import { RegisterSW } from "@/components/RegisterSW";
import { SiteFooter } from "@/components/SiteFooter";
import { showDrafts } from "@/lib/site";
import "./globals.css";

const arabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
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
    <html lang="en" className={arabic.variable}>
      <body>
        <DraftBanner />
        <header className="site-header">
          <Link href="/">Sunnah Coach</Link>
        </header>
        {children}
        <SiteFooter />
        {process.env.NODE_ENV === "production" && !showDrafts && <RegisterSW />}
      </body>
    </html>
  );
}
