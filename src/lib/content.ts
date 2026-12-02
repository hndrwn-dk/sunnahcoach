import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import matter from "gray-matter";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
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

export interface HadithRef {
  urn: number;
  ref: string;
}

export interface Practice {
  slug: string;
  title: string;
  summary: string;
  body: string;
  personas: PersonaId[];
  times: TimeId[];
  relationships: RelationshipId[];
  situations: SituationId[];
  personaSummary: Partial<Record<PersonaId, string>>;
  /** At least one. */
  hadith: HadithRef[];
  status: "draft" | "reviewed" | "published";
  reviewedBy?: string;
}

export interface Persona {
  id: PersonaId;
  title: string;
  blurb: string;
}

export const PRACTICES_DIR = join(process.cwd(), "content", "practices");
export const PERSONAS_FILE = join(process.cwd(), "content", "personas.yaml");

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const text = z.string().trim().min(1);

const frontMatter = z
  .strictObject({
    title: text,
    summary: text,
    personas: z.array(z.enum(PERSONAS)).min(1),
    times: z.array(z.enum(TIMES)).default([]),
    relationships: z.array(z.enum(RELATIONSHIPS)).default([]),
    situations: z.array(z.enum(SITUATIONS)).default([]),
    personaSummary: z.partialRecord(z.enum(PERSONAS), text).default({}),
    hadith: z.array(z.strictObject({ urn: z.number().int().positive(), ref: text })).min(1),
    status: z.enum(["draft", "reviewed", "published"]),
    reviewedBy: text.optional(),
  })
  .superRefine((p, ctx) => {
    if (p.times.length + p.relationships.length + p.situations.length === 0) {
      ctx.addIssue({ code: "custom", message: "needs at least one of times, relationships or situations" });
    }
    if (p.status !== "draft" && !p.reviewedBy) {
      ctx.addIssue({ code: "custom", path: ["reviewedBy"], message: `reviewedBy is required when status is ${p.status}` });
    }
    for (const id of Object.keys(p.personaSummary) as PersonaId[]) {
      if (!p.personas.includes(id)) {
        ctx.addIssue({ code: "custom", path: ["personaSummary", id], message: `persona ${id} is not in personas` });
      }
    }
  });

function parsePractice(file: string): Practice {
  const name = basename(file);
  const slug = name.replace(/\.md$/, "");
  if (!SLUG.test(slug)) {
    throw new Error(`${name}: slug "${slug}" must match ${SLUG}`);
  }
  const { data, content } = matter(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
  const result = frontMatter.safeParse(data);
  if (!result.success) {
    throw new Error(`${name}: invalid front matter\n${z.prettifyError(result.error)}`);
  }
  return { slug, ...result.data, body: content };
}

/** Loads every practice file. Throws, naming the file, on the first invalid one. */
export function loadPractices(dir: string = PRACTICES_DIR): Practice[] {
  return readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => parsePractice(join(/*turbopackIgnore: true*/ dir, f)));
}

const personasSchema = z.array(z.strictObject({ id: z.enum(PERSONAS), title: text, blurb: text }));

export function loadPersonas(file: string = PERSONAS_FILE): Persona[] {
  const result = personasSchema.safeParse(parseYaml(readFileSync(/*turbopackIgnore: true*/ file, "utf8")));
  if (!result.success) {
    throw new Error(`${basename(file)}: invalid personas\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
