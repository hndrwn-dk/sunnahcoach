import { PersonaPicker } from "@/components/PersonaPicker";
import { getPersonas } from "@/lib/site";

export default function Home() {
  return (
    <main className="page">
      <h1>Who are you?</h1>
      <p className="lead">
        Choose who you are, and follow the sunnah through your day, your relationships and life&rsquo;s moments, each
        practice with the hadith behind it.
      </p>
      <PersonaPicker personas={getPersonas()} />
    </main>
  );
}
