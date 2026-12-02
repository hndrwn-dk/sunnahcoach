import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { StatusBadge } from "@/components/DraftBanner";
import { HadithCard } from "@/components/HadithCard";
import { ChevronLeft, ChevronRight } from "@/components/Icon";
import { BACK, FORWARD, PageTransition } from "@/components/PageTransition";
import { allPracticePaths, canonicalPersona, getPersonaView, getPracticeView, practiceNeighbours } from "@/lib/site";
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
  const near = practiceNeighbours(id, practice.slug);

  return (
    <PageTransition>
      <main className="page">
        <div className="practice-top">
          <Link className="back" href={`/${id}`} transitionTypes={BACK}>
            <ChevronLeft className="back-icon" />
            {persona.title}
          </Link>
          {near && (
            <span className="position">
              {near.position} of {near.total}
            </span>
          )}
        </div>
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
        {near && (near.previous || near.next) && (
          <nav className="reader-bar" aria-label="More practices">
            {near.previous ? (
              <Link
                className="reader-prev"
                href={`/${id}/${near.previous.practice.slug}`}
                transitionTypes={BACK}
                aria-label={`Previous: ${near.previous.practice.title}`}
              >
                <ChevronLeft className="reader-icon" />
              </Link>
            ) : (
              <span className="reader-prev" data-disabled aria-hidden>
                <ChevronLeft className="reader-icon" />
              </span>
            )}
            {near.next ? (
              <Link className="reader-next" href={`/${id}/${near.next.practice.slug}`} transitionTypes={FORWARD}>
                <span className="reader-text">
                  <span className="reader-label">Next</span>
                  <span className="reader-title">{near.next.practice.title}</span>
                </span>
                <ChevronRight className="reader-icon" />
              </Link>
            ) : (
              <Link className="reader-next" href={`/${id}`} transitionTypes={BACK}>
                <span className="reader-text">
                  <span className="reader-label">You have reached the end</span>
                  <span className="reader-title">Back to all practices</span>
                </span>
                <ChevronRight className="reader-icon" />
              </Link>
            )}
          </nav>
        )}
      </main>
    </PageTransition>
  );
}
