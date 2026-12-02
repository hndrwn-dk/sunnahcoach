import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { DoneButton } from "@/components/Daily";
import { StatusBadge } from "@/components/DraftBanner";
import { HadithCard } from "@/components/HadithCard";
import { ChevronLeft, ChevronRight } from "@/components/Icon";
import { BACK, FORWARD, PageTransition } from "@/components/PageTransition";
import { ShareButton } from "@/components/ShareButton";
import { practiceUrl, shareText } from "@/lib/share";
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
        {view.hadith.map((h) => (
          <HadithCard key={h.urn} hadith={h} />
        ))}
        <DoneButton slug={practice.slug} />
        <ShareButton
          title={practice.title}
          text={shareText(practice.title, view.hadith, practiceUrl(id, practice.slug))}
        />
        {near && (near.previous || near.next) && (
          <nav className="pager" aria-label="More practices">
            {near.previous ? (
              <Link className="pager-link" href={`/${id}/${near.previous.practice.slug}`} transitionTypes={BACK}>
                <ChevronLeft className="chevron" />
                <span>
                  <span className="pager-label">Previous</span>
                  <span className="pager-title">{near.previous.practice.title}</span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {near.next && (
              <Link
                className="pager-link pager-next"
                href={`/${id}/${near.next.practice.slug}`}
                transitionTypes={FORWARD}
              >
                <span>
                  <span className="pager-label">Next</span>
                  <span className="pager-title">{near.next.practice.title}</span>
                </span>
                <ChevronRight className="chevron" />
              </Link>
            )}
          </nav>
        )}
      </main>
    </PageTransition>
  );
}
