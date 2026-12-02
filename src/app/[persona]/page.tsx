import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  heading,
  persona,
  groups,
}: {
  heading: string;
  persona: PersonaId;
  groups: { key: string; practices: PracticeView[] }[];
}) {
  if (groups.length === 0) return null;
  return (
    <section>
      <h2>{heading}</h2>
      {groups.map((g) => (
        <div key={g.key}>
          <h3>{LABELS[g.key as keyof typeof LABELS]}</h3>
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

  return (
    <main className="page">
      <h1>{view.persona.title}</h1>
      <p className="lead">{view.persona.blurb}</p>
      <p>
        <Link href="/">Change</Link>
      </p>
      {empty ? (
        <p className="muted">Content for this persona is being reviewed.</p>
      ) : (
        <>
          <Section
            heading="Your day"
            persona={id}
            groups={view.day.map((g) => ({ key: g.time, practices: g.practices }))}
          />
          <Section
            heading="Your relationships"
            persona={id}
            groups={view.relationships.map((g) => ({ key: g.relationship, practices: g.practices }))}
          />
          <Section
            heading="Situations"
            persona={id}
            groups={view.situations.map((g) => ({ key: g.situation, practices: g.practices }))}
          />
        </>
      )}
    </main>
  );
}
