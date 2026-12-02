import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadPersonas, loadPractices, type Persona, type Practice } from "./content";
import type { Hadith } from "./types";
import {
  PERSONAS,
  RELATIONSHIPS,
  SITUATIONS,
  TIMES,
  type PersonaId,
  type RelationshipId,
  type SituationId,
  type TimeId,
} from "./vocab";

export interface SiteSource {
  practices: Practice[];
  personas: Persona[];
  hadith: Record<string, Hadith>;
}

/** A practice as one persona sees it: summary resolved, hadith loaded. */
export interface PracticeView {
  practice: Practice;
  summary: string;
  hadith: Hadith[];
}

export interface PersonaView {
  persona: Persona;
  day: { time: TimeId; practices: PracticeView[] }[];
  relationships: { relationship: RelationshipId; practices: PracticeView[] }[];
  situations: { situation: SituationId; practices: PracticeView[] }[];
}

export interface SiteMeta {
  snapshotDate: string;
  generatedAt: string;
  hadithCount: number;
}

const DATA_DIR = join(process.cwd(), "data");

/** True when draft content is shown (preview deployments only). */
export const showDrafts: boolean = process.env.SHOW_DRAFTS === "1";

const draftsShown = () => process.env.SHOW_DRAFTS === "1";

let cached: SiteSource | undefined;
function defaultSource(): SiteSource {
  cached ??= {
    practices: loadPractices(),
    personas: loadPersonas(),
    hadith: JSON.parse(readFileSync(/*turbopackIgnore: true*/ join(DATA_DIR, "hadith.json"), "utf8")) as Record<string, Hadith>,
  };
  return cached;
}

/** Published practices only, or every practice when SHOW_DRAFTS=1. */
export function visiblePractices(src: SiteSource = defaultSource()): Practice[] {
  const all = draftsShown();
  return src.practices.filter((p) => all || p.status === "published");
}

function view(p: Practice, persona: PersonaId, src: SiteSource): PracticeView {
  const hadith = p.hadith.map(({ urn, ref }) => {
    const h = src.hadith[String(urn)];
    if (!h) {
      throw new Error(`${p.slug}: hadith ${urn} (${ref}) is missing from data/hadith.json; run pipeline sync`);
    }
    return h;
  });
  return { practice: p, summary: p.personaSummary[persona] ?? p.summary, hadith };
}

function group<K extends string, F extends string>(
  ids: readonly K[],
  field: F,
  tags: (p: Practice) => readonly string[],
  practices: Practice[],
  persona: PersonaId,
  src: SiteSource,
): ({ [P in F]: K } & { practices: PracticeView[] })[] {
  return ids
    .map((id) => ({
      [field]: id,
      practices: practices.filter((p) => tags(p).includes(id)).map((p) => view(p, persona, src)),
    }))
    .filter((g) => g.practices.length > 0) as ({ [P in F]: K } & { practices: PracticeView[] })[];
}

export function getPersonaView(id: PersonaId, src: SiteSource = defaultSource()): PersonaView {
  const persona = src.personas.find((p) => p.id === id);
  if (!persona) throw new Error(`Unknown persona "${id}" (not in content/personas.yaml)`);
  const practices = visiblePractices(src).filter((p) => p.personas.includes(id));
  return {
    persona,
    day: group(TIMES, "time", (p) => p.times, practices, id, src),
    relationships: group(RELATIONSHIPS, "relationship", (p) => p.relationships, practices, id, src),
    situations: group(SITUATIONS, "situation", (p) => p.situations, practices, id, src),
  };
}

/**
 * Every practice a persona sees, once each, in reading order: the day from
 * waking to sleep, then relationships, then situations.
 */
export function personaSequence(id: PersonaId, src: SiteSource = defaultSource()): PracticeView[] {
  const v = getPersonaView(id, src);
  const seen = new Set<string>();
  return [...v.day, ...v.relationships, ...v.situations]
    .flatMap((g) => g.practices)
    .filter((p) => !seen.has(p.practice.slug) && seen.add(p.practice.slug));
}

export interface Neighbours {
  previous?: PracticeView;
  next?: PracticeView;
  /** 1-based position in the persona's sequence. */
  position: number;
  total: number;
}

/** The practices before and after one in the persona's sequence. Undefined when it is not in the sequence. */
export function practiceNeighbours(
  persona: PersonaId,
  slug: string,
  src: SiteSource = defaultSource(),
): Neighbours | undefined {
  const seq = personaSequence(persona, src);
  const i = seq.findIndex((p) => p.practice.slug === slug);
  if (i < 0) return undefined;
  return { previous: seq[i - 1], next: seq[i + 1], position: i + 1, total: seq.length };
}

/** Undefined when the practice is hidden, unknown, or not tagged for the persona. */
export function getPracticeView(
  persona: PersonaId,
  slug: string,
  src: SiteSource = defaultSource(),
): PracticeView | undefined {
  const p = visiblePractices(src).find((x) => x.slug === slug);
  return p && p.personas.includes(persona) ? view(p, persona, src) : undefined;
}

export function allPracticePaths(src: SiteSource = defaultSource()): { persona: PersonaId; slug: string }[] {
  return visiblePractices(src).flatMap((p) =>
    PERSONAS.filter((id) => p.personas.includes(id)).map((persona) => ({ persona, slug: p.slug })),
  );
}

/** The persona whose URL is canonical for a practice: parent if tagged, else the first in PERSONAS order. */
export function canonicalPersona(p: Pick<Practice, "personas">): PersonaId {
  if (p.personas.includes("parent")) return "parent";
  return PERSONAS.find((id) => p.personas.includes(id))!;
}

export function getPersonas(src: SiteSource = defaultSource()): Persona[] {
  return src.personas;
}

export function getMeta(file: string = join(DATA_DIR, "meta.json")): SiteMeta {
  return JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8")) as SiteMeta;
}
