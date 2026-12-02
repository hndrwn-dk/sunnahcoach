import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { StatusBadge } from "@/components/DraftBanner";
import { HadithCard } from "@/components/HadithCard";
import { ChevronLeft } from "@/components/Icon";
import { allPracticePaths, canonicalPersona, getPersonaView, getPracticeView } from "@/lib/site";
import { PERSONAS, type PersonaId } from "@/lib/vocab";

export const dynamicParams = false;

export function generateStaticParams() {
  return allPracticePaths();
}

async function load(params: PageProps<"/[persona]/[slug]">["params"]) {
  const { persona, slug } = await params;
  const id = PERSONAS.find((p) => p === persona) as PersonaId | undefined;
  const view = id && getPracticeView(id, slug);
  if (!id || !view) notFound();
  return { id, view };
}

export async function generateMetadata({ params }: PageProps<"/[persona]/[slug]">): Promise<Metadata> {
  const { view } = await load(params);
  return {
    title: view.practice.title,
    description: view.summary,
    alternates: { canonical: `/${canonicalPersona(view.practice)}/${view.practice.slug}` },
  };
}

export default async function PracticePage({ params }: PageProps<"/[persona]/[slug]">) {
  const { id, view } = await load(params);
  const persona = getPersonaView(id).persona;
  const { practice } = view;

  return (
    <main className="page">
      <Link className="back" href={`/${id}`}>
        <ChevronLeft className="back-icon" />
        {persona.title}
      </Link>
      <h1>
        {practice.title}
        <StatusBadge status={practice.status} />
      </h1>
      <p className="lead">{view.summary}</p>
      {practice.body.trim() && (
        <div className="prose">
          <Markdown skipHtml>{practice.body}</Markdown>
        </div>
      )}
      <h2 className="eyebrow">The hadith</h2>
      {view.hadith.map((h) => (
        <HadithCard key={h.urn} hadith={h} />
      ))}
    </main>
  );
}
