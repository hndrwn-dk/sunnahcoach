import { DayStrip } from "@/components/DayStrip";
import { PageTransition } from "@/components/PageTransition";
import { PersonaPicker } from "@/components/PersonaPicker";
import { getPersonas, personaSequence } from "@/lib/site";

export default function Home() {
  const personas = getPersonas().map((p) => ({ ...p, count: personaSequence(p.id).length }));
  return (
    <PageTransition>
      <main className="page page-home">
        <header className="home-hero">
          <p className="kicker">The sunnah, for where you are in life</p>
          <h1 className="display">Who are you?</h1>
          <p className="lead">
            Choose who you are, and follow the sunnah through your day, your relationships and life&rsquo;s moments,
            each practice with the hadith behind it.
          </p>
        </header>
        <PersonaPicker personas={personas} />
        <section className="home-day" aria-labelledby="home-day-heading">
          <h2 id="home-day-heading">One day, from waking to sleep</h2>
          <p className="muted">Every persona follows the same day. Each stop holds the practices that belong to it.</p>
          <DayStrip />
        </section>
      </main>
    </PageTransition>
  );
}
