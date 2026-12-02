import { PageTransition } from "@/components/PageTransition";
import type { Metadata } from "next";
import { CORRECTIONS_EMAIL, CORRECTIONS_HREF } from "@/components/SiteFooter";
import { getMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "About and sources",
  description: "Where the hadith on Sunnah Coach come from, how grades are shown, and how to report a mistake.",
  alternates: { canonical: "/about" },
};

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export default function AboutPage() {
  const meta = getMeta();

  return (
    <PageTransition>
      <main className="page">
        <h1>About Sunnah Coach</h1>
        <p className="lead">
          Sunnah Coach shows how a Muslim can live by the sunnah of the Prophet Muhammad ﷺ at each stage of life, from
          waking up to going back to sleep. Choose who you are, and each practice comes with the hadith behind it.
        </p>

        <h2>Where the hadith come from</h2>
        <p>
          Every hadith is taken from the official data snapshot published by{" "}
          <a href="https://sunnah.com" rel="noopener">
            sunnah.com
          </a>{" "}
          and served from our own copy. The data is refreshed every month to pick up corrections.
        </p>
        <p>Data last refreshed: {meta.snapshotDate ? formatDate(meta.snapshotDate) : "not yet"}.</p>
        <p>
          Arabic and English text is shown exactly as provided. Only formatting is cleaned: stray markup is removed and
          line breaks are tidied. Each hadith links to the same hadith on sunnah.com.
        </p>

        <h2>How grades are shown</h2>
        <p>
          Practices here cite only hadith graded sahih (authentic) or hasan (good). Hadith from Sahih al-Bukhari and
          Sahih Muslim count as sahih. The grade label from the source is shown with each hadith, as written there.
        </p>

        <h2>Mistakes and corrections</h2>
        <p>
          The hadith texts and grades come from sunnah.com. The short summaries are written by Sunnah Coach and have not
          been reviewed by a qualified scholar.
        </p>
        <p>
          Whatever is correct here is from Allah, and any mistake is from us. If you find one, please tell us at{" "}
          <a href={CORRECTIONS_HREF}>{CORRECTIONS_EMAIL}</a> so we can correct it.
        </p>

        <h2>Your daily ticks</h2>
      <p>
        When you mark a practice as done, that is saved in your own browser on this device only. It is not sent to us
        or to anyone else, and there are no accounts. Clearing your browser data removes it.
      </p>

      <h2>Not a source of rulings</h2>
        <p>
          Sunnah Coach gathers practices and the hadith behind them. It does not issue religious rulings (fatwa), and a
          single hadith is not the final word on any legal question. For a ruling, ask a qualified scholar.
        </p>

        <h2>Independent of sunnah.com</h2>
        <p>
          Sunnah Coach is an independent project. It is not affiliated with or endorsed by sunnah.com, whose work makes
          this site possible.
        </p>
      </main>
    </PageTransition>
  );
}
