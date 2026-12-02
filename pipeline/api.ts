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
      const ar = h.hadith?.find((t) => t.lang === "ar");
      if (ar && chunk.includes(ar.urn)) byUrn.set(ar.urn, h);
    }
    for (const urn of chunk) if (!byUrn.has(urn) && !missing.includes(urn)) missing.push(urn);
  }
  return { byUrn, missing };
}
