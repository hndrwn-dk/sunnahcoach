import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TodaySummary } from "@/components/Daily";
import { BookIcon, Glyph, PersonaIcon } from "@/components/Icon";
import { NowBadge } from "@/components/NowBadge";
import { PageTransition } from "@/components/PageTransition";
import { PersonaSwitcher } from "@/components/PersonaSwitcher";
import { PracticeList } from "@/components/PracticeList";
import { SectionNav } from "@/components/SectionNav";
import { getPersonaView, personaSequence, type PracticeView } from "@/lib/site";
import { LABELS, PERSONAS, type PersonaId, type TimeId } from "@/lib/vocab";

export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONAS.map((persona) => ({ persona }));
}

function personaId(value: string): PersonaId {
  const id = PERSONAS.find((p) => p === value);
  if (!id) notFound();
  return id;
}

export async function generateMetadata({ params }: PageProps<"/[persona]">): Promise<Metadata> {
  const { persona } = await params;
  const view = getPersonaView(personaId(persona));
  return {
    title: view.persona.title,
    description: view.persona.blurb,
    alternates: { canonical: `/${persona}` },
  };
}

interface Group {
  key: string;
  practices: PracticeView[];
}

/** The day, drawn as a line from waking to sleep with one stop per part of the day. */
function Day({ persona, groups }: { persona: PersonaId; groups: Group[] }) {
  return (
    <section id="day" className="section">
      <h2 className="section-title">
        <Glyph id="morning" />
        Your day
      </h2>
      <ol className="timeline">
        {groups.map((g) => (
          <li key={g.key} className="stop">
            <h3 className="group-label">
              {LABELS[g.key as TimeId]}
              <NowBadge time={g.key as TimeId} />
            </h3>
            <PracticeList persona={persona} items={g.practices} icon={g.key} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function Section({
  id,
  heading,
  persona,
  groups,
}: {
  id: string;
  heading: string;
  persona: PersonaId;
  groups: Group[];
}) {
  return (
    <section id={id} className="section">
      <h2 className="section-title">
        <Glyph id={id} />
        {heading}
      </h2>
      {groups.map((g) => (
        <div key={g.key} className="group-block">
          <h3 className="group-label">{LABELS[g.key as keyof typeof LABELS]}</h3>
          <PracticeList persona={persona} items={g.practices} icon={g.key} />
        </div>
      ))}
    </section>
  );
}

export default async function PersonaPage({ params }: PageProps<"/[persona]">) {
  const id = personaId((await params).persona);
  const view = getPersonaView(id);

  const day = view.day.map((g) => ({ key: g.time, practices: g.practices }));
  const relationships = view.relationships.map((g) => ({ key: g.relationship, practices: g.practices }));
  const situations = view.situations.map((g) => ({ key: g.situation, practices: g.practices }));
  const sections = [
    { id: "day", label: "Your day", groups: day },
    { id: "relationships", label: "Relationships", groups: relationships },
    { id: "situations", label: "Situations", groups: situations },
  ].filter((s) => s.groups.length > 0);

  return (
    <PageTransition>
      <main className="page">
        <PersonaSwitcher current={id} />
        <header className="hero">
          <span className="hero-icon">
            <PersonaIcon id={id} />
          </span>
          <div>
            <h1>{view.persona.title}</h1>
            <p className="lead">{view.persona.blurb}</p>
          </div>
        </header>
        {sections.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">
              <BookIcon />
            </span>
            <h2>Being reviewed</h2>
            <p>
              Each practice is checked against its hadith by a qualified reviewer before it appears here. Please check
              back soon.
            </p>
            <Link href="/about">How the content is reviewed</Link>
          </div>
        ) : (
          <>
            <TodaySummary slugs={personaSequence(id).map((p) => p.practice.slug)} />
            {sections.length > 1 && <SectionNav sections={sections.map(({ id, label }) => ({ id, label }))} />}
            {day.length > 0 && <Day persona={id} groups={day} />}
            {relationships.length > 0 && (
              <Section id="relationships" heading="Your relationships" persona={id} groups={relationships} />
            )}
            {situations.length > 0 && <Section id="situations" heading="Situations" persona={id} groups={situations} />}
          </>
        )}
      </main>
    </PageTransition>
  );
}
