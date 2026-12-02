import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookIcon, PersonaIcon } from "@/components/Icon";
import { PracticeList } from "@/components/PracticeList";
import { getPersonaView, type PracticeView } from "@/lib/site";
import { LABELS, PERSONAS, type PersonaId } from "@/lib/vocab";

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

function Section({
  id,
  heading,
  persona,
  groups,
}: {
  id: string;
  heading: string;
  persona: PersonaId;
  groups: { key: string; practices: PracticeView[] }[];
}) {
  if (groups.length === 0) return null;
  return (
    <section id={id} className="section">
      <h2>{heading}</h2>
      {groups.map((g) => (
        <div key={g.key} className="group-block">
          <h3 className="group-label">{LABELS[g.key as keyof typeof LABELS]}</h3>
          <PracticeList persona={persona} items={g.practices} />
        </div>
      ))}
    </section>
  );
}

export default async function PersonaPage({ params }: PageProps<"/[persona]">) {
  const id = personaId((await params).persona);
  const view = getPersonaView(id);
  const empty = view.day.length + view.relationships.length + view.situations.length === 0;

  const sections = [
    { id: "day", heading: "Your day", groups: view.day.map((g) => ({ key: g.time, practices: g.practices })) },
    {
      id: "relationships",
      heading: "Your relationships",
      groups: view.relationships.map((g) => ({ key: g.relationship, practices: g.practices })),
    },
    {
      id: "situations",
      heading: "Situations",
      groups: view.situations.map((g) => ({ key: g.situation, practices: g.practices })),
    },
  ].filter((s) => s.groups.length > 0);

  return (
    <main className="page">
      <header className="hero">
        <span className="hero-icon">
          <PersonaIcon id={id} />
        </span>
        <h1>{view.persona.title}</h1>
        <p className="lead">{view.persona.blurb}</p>
        <Link className="pill" href="/">
          Change
        </Link>
      </header>
      {empty ? (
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
          {sections.length > 1 && (
            <nav className="jump" aria-label="Sections">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.heading}
                </a>
              ))}
            </nav>
          )}
          {sections.map((s) => (
            <Section key={s.id} id={s.id} heading={s.heading} persona={id} groups={s.groups} />
          ))}
        </>
      )}
    </main>
  );
}
