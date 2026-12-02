/**
 * Minimal client for the sunnah.com API (https://api.sunnah.com), used only by
 * the scheduled drift check in CI. The key is read from the environment by the
 * caller and sent only in the X-API-Key header; it never appears in a message.
 */

export const API_BASE = "https://api.sunnah.com";
/** The API's limit on URNs per /v1/hadiths/urns request. */
const MAX_URNS = 100;
/** The key is capped at 5 requests per second; stay well below it. */
const REQUEST_GAP_MS = 400;

export interface ApiGrade {
  graded_by: string | null;
  grade: string;
}

export interface ApiHadithText {
  lang: string;
  chapterNumber: string | null;
  chapterTitle: string | null;
  urn: number;
  body: string | null;
  grades: ApiGrade[];
}

/** One hadith as `serialize()` in github.com/sunnah-com/api returns it. */
export interface ApiHadith {
  collection: string;
  bookNumber: string;
  chapterId: string;
  hadithNumber: string;
  hadith: ApiHadithText[];
}

interface UrnsResponse {
  count: number;
  missing: number[];
  data: ApiHadith[];
}

type Fetch = typeof fetch;

const isStr = (v: unknown): v is string => typeof v === "string";
const isStrOrNull = (v: unknown) => v === null || typeof v === "string";

/**
 * Checks one hadith against the ApiHadith shape at runtime, so a malformed or
 * hostile response cannot pass other types (objects, non-integer URNs) into
 * the drift report. Returns the first problem, naming only the field.
 */
function shapeProblem(h: unknown): string | null {
  if (!h || typeof h !== "object") return "not an object";
  const o = h as Record<string, unknown>;
  for (const f of ["collection", "hadithNumber"] as const) if (!isStr(o[f])) return `${f} is not a string`;
  if (!Array.isArray(o.hadith)) return "hadith is not a list";
  for (const t of o.hadith as unknown[]) {
    if (!t || typeof t !== "object") return "hadith entry is not an object";
    const e = t as Record<string, unknown>;
    if (!isStr(e.lang)) return "lang is not a string";
    if (!Number.isSafeInteger(e.urn)) return "urn is not an integer";
    if (!isStrOrNull(e.body)) return "body is not a string";
    if (!isStrOrNull(e.chapterTitle)) return "chapterTitle is not a string";
    if (!Array.isArray(e.grades)) return "grades is not a list";
    for (const g of e.grades as unknown[]) {
      if (!g || typeof g !== "object" || !isStr((g as Record<string, unknown>).grade)) return "grade is not a string";
    }
  }
  return null;
}

/**
 * Fetches hadith by URN with `GET /v1/hadiths/urns?urns=a,b,c`. The API matches
 * either URN, so results are returned keyed by their Arabic URN as listed in
 * `urns`; URNs the API does not know are returned in `missing`.
 */
export async function fetchHadithByUrns(
  urns: number[],
  opts: { apiKey: string; fetchImpl?: Fetch; baseUrl?: string; gapMs?: number },
): Promise<{ byUrn: Map<number, ApiHadith>; missing: number[] }> {
  const { apiKey, fetchImpl = fetch, baseUrl = API_BASE, gapMs = REQUEST_GAP_MS } = opts;
  if (!apiKey) throw new Error("SUNNAH_API_KEY is not set.");
  const unique = [...new Set(urns)].sort((a, b) => a - b);
  const byUrn = new Map<number, ApiHadith>();
  const missing: number[] = [];

  for (let i = 0; i < unique.length; i += MAX_URNS) {
    if (i > 0) await new Promise((r) => setTimeout(r, gapMs));
    const chunk = unique.slice(i, i + MAX_URNS);
    const url = `${baseUrl}/v1/hadiths/urns?urns=${chunk.join(",")}`;
    let res: Response;
    try {
      // redirect: "error" so the key is never re-sent to another host.
      res = await fetchImpl(url, { headers: { "X-API-Key": apiKey, Accept: "application/json" }, redirect: "error" });
    } catch (e) {
      throw new Error(`sunnah.com API request failed: ${(e as Error).name}`);
    }
    if (!res.ok) throw new Error(`sunnah.com API returned HTTP ${res.status} for /v1/hadiths/urns`);
    const body = (await res.json()) as UrnsResponse;
    if (!body || !Array.isArray(body.data) || !Array.isArray(body.missing)) {
      throw new Error("sunnah.com API response is not in the expected {count, missing, data} shape");
    }
    for (const h of body.data) {
      const problem = shapeProblem(h);
      if (problem) throw new Error(`sunnah.com API response has an unexpected hadith: ${problem}`);
      const ar = h.hadith.find((t) => t.lang === "ar");
      if (ar && chunk.includes(ar.urn)) byUrn.set(ar.urn, h);
    }
    for (const urn of chunk) if (!byUrn.has(urn) && !missing.includes(urn)) missing.push(urn);
  }
  return { byUrn, missing };
}
