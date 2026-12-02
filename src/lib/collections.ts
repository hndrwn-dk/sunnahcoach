import type { Hadith } from "./types";

/** Display names for the 15 collections in the sunnah.com snapshot. */
export const COLLECTION_TITLES: Record<string, string> = {
  bukhari: "Sahih al-Bukhari",
  muslim: "Sahih Muslim",
  nasai: "Sunan an-Nasa'i",
  abudawud: "Sunan Abi Dawud",
  tirmidhi: "Jami` at-Tirmidhi",
  ibnmajah: "Sunan Ibn Majah",
  mishkat: "Mishkat al-Masabih",
  riyadussalihin: "Riyad as-Salihin",
  ahmad: "Musnad Ahmad",
  adab: "Al-Adab Al-Mufrad",
  shamail: "Ash-Shama'il Al-Muhammadiyah",
  bulugh: "Bulugh al-Maram",
  hisn: "Hisn al-Muslim",
  forty: "Forty Hadith",
  virtues: "Virtues of the Qur'an",
};

export function collectionTitle(id: string): string {
  return Object.hasOwn(COLLECTION_TITLES, id) ? COLLECTION_TITLES[id] : id;
}

export function hadithUrl(h: Pick<Hadith, "englishUrn">): string {
  return `https://sunnah.com/urn/${h.englishUrn}`;
}
