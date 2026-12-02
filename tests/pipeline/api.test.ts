import { describe, expect, test } from "vitest";
import { fetchHadithByUrns, type ApiHadith } from "../../pipeline/api";

const KEY = "test-key-not-real-0123456789";

function hadith(arUrn: number, enUrn: number): ApiHadith {
  return {
    collection: "bukhari",
    bookNumber: "1",
    chapterId: "1.00",
    hadithNumber: String(arUrn),
    hadith: [
      { lang: "en", chapterNumber: "1", chapterTitle: "", urn: enUrn, body: "x", grades: [] },
      { lang: "ar", chapterNumber: "1", chapterTitle: "", urn: arUrn, body: "س", grades: [] },
    ],
  };
}

function fakeFetch(handler: (url: string, init?: RequestInit) => Response) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const impl = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return handler(url, init);
  }) as typeof fetch;
  return { impl, calls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("fetchHadithByUrns", () => {
  test("sends the key only in the X-API-Key header and reports missing URNs", async () => {
    const { impl, calls } = fakeFetch(() => json({ count: 1, missing: [20], data: [hadith(10, 1)] }));
    const { byUrn, missing } = await fetchHadithByUrns([20, 10, 10], { apiKey: KEY, fetchImpl: impl });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://api.sunnah.com/v1/hadiths/urns?urns=10,20");
    expect(calls[0].url).not.toContain(KEY);
    expect((calls[0].init?.headers as Record<string, string>)["X-API-Key"]).toBe(KEY);
    expect(calls[0].init?.redirect).toBe("error");
    expect([...byUrn.keys()]).toEqual([10]);
    expect(missing).toEqual([20]);
  });

  test("a hadith matched only by its English URN is not taken for the requested one", async () => {
    // The API matches either URN; Arabic URN 30 here belongs to another hadith whose English URN is 10.
    const { impl } = fakeFetch(() => json({ count: 1, missing: [], data: [hadith(30, 10)] }));
    const { byUrn, missing } = await fetchHadithByUrns([10], { apiKey: KEY, fetchImpl: impl });
    expect(byUrn.size).toBe(0);
    expect(missing).toEqual([10]);
  });

  test("splits more than 100 URNs into several requests", async () => {
    const { impl, calls } = fakeFetch((url) => {
      const urns = new URL(url).searchParams.get("urns")!.split(",").map(Number);
      return json({ count: urns.length, missing: [], data: urns.map((u) => hadith(u, u + 1_000_000)) });
    });
    const urns = Array.from({ length: 150 }, (_, i) => i + 1);
    const { byUrn } = await fetchHadithByUrns(urns, { apiKey: KEY, fetchImpl: impl, gapMs: 0 });
    expect(calls).toHaveLength(2);
    expect(byUrn.size).toBe(150);
  });

  test("an HTTP error fails without revealing the key", async () => {
    const { impl } = fakeFetch(() => json({ message: "Forbidden" }, 403));
    const err = await fetchHadithByUrns([10], { apiKey: KEY, fetchImpl: impl }).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toBe("sunnah.com API returned HTTP 403 for /v1/hadiths/urns");
    expect((err as Error).message).not.toContain(KEY);
  });

  test("a network error fails without revealing the key", async () => {
    const impl = (async () => {
      throw new TypeError(`fetch failed for ${KEY}`);
    }) as typeof fetch;
    const err = (await fetchHadithByUrns([10], { apiKey: KEY, fetchImpl: impl }).catch((e: Error) => e)) as Error;
    expect(err.message).toBe("sunnah.com API request failed: TypeError");
  });

  test("an unexpected response shape fails", async () => {
    const { impl } = fakeFetch(() => json({ hadith: [] }));
    await expect(fetchHadithByUrns([10], { apiKey: KEY, fetchImpl: impl })).rejects.toThrow(/expected/);
  });

  test.each([
    ["a non-integer English URN", (h: ApiHadith) => ((h.hadith[0] as { urn: unknown }).urn = "1\n@someone [x](https://evil.example)"), /urn is not an integer/],
    ["a body that is not a string", (h: ApiHadith) => ((h.hadith[0] as { body: unknown }).body = { html: "x" }), /body is not a string/],
    ["a grade that is not a string", (h: ApiHadith) => ((h.hadith[0] as { grades: unknown }).grades = [{ grade: 5 }]), /grade is not a string/],
    ["a missing hadith number", (h: ApiHadith) => ((h as { hadithNumber: unknown }).hadithNumber = undefined), /hadithNumber is not a string/],
  ])("a response with %s fails", async (_name, edit, message) => {
    const h = hadith(10, 1);
    edit(h);
    const { impl } = fakeFetch(() => json({ count: 1, missing: [], data: [h] }));
    await expect(fetchHadithByUrns([10], { apiKey: KEY, fetchImpl: impl })).rejects.toThrow(message);
  });

  test("no key fails before any request", async () => {
    const { impl, calls } = fakeFetch(() => json({}));
    await expect(fetchHadithByUrns([10], { apiKey: "", fetchImpl: impl })).rejects.toThrow("SUNNAH_API_KEY is not set.");
    expect(calls).toHaveLength(0);
  });
});
