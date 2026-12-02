import { expect, test } from "vitest";
import { COLLECTION_TITLES, collectionTitle, hadithUrl } from "@/lib/collections";

test("hadithUrl links to the sunnah.com URN page", () => {
  expect(hadithUrl({ englishUrn: 10 })).toBe("https://sunnah.com/urn/10");
});

test("collectionTitle gives display names and falls back to the id", () => {
  expect(collectionTitle("riyadussalihin")).toBe("Riyad as-Salihin");
  expect(collectionTitle("unknown")).toBe("unknown");
});

test("all 15 snapshot collections have titles", () => {
  expect(Object.keys(COLLECTION_TITLES).sort()).toEqual(
    [
      "bukhari", "muslim", "nasai", "abudawud", "tirmidhi", "ibnmajah", "mishkat", "riyadussalihin",
      "ahmad", "adab", "shamail", "bulugh", "hisn", "forty", "virtues",
    ].sort(),
  );
});
