import { expect, test } from "vitest";
import { gradeText, practiceUrl, shareText } from "@/lib/share";

const base = {
  collection: "bukhari",
  hadithNumber: "1",
  grade: "sahih" as const,
  gradeLabel: "",
  english: "Actions are judged by intentions.\n\nSecond paragraph.",
  arabic: { isnad: "حَدَّثَنَا الْحُمَيْدِيُّ،", matn: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ" },
};

test("practiceUrl points at the practice on sunnahcoach.com", () => {
  expect(practiceUrl("parent", "intention")).toBe("https://sunnahcoach.com/parent/intention");
});

test("gradeText uses the label, or Sahih for an unlabelled sahih hadith", () => {
  expect(gradeText({ grade: "hasan", gradeLabel: "Hasan (Darussalam)" })).toBe("Hasan (Darussalam)");
  expect(gradeText({ grade: "sahih", gradeLabel: "" })).toBe("Sahih");
  expect(gradeText({ grade: "ungraded", gradeLabel: "" })).toBe("");
});

test("shareText has the title, the hadith exactly as stored, its reference and grade, and the link", () => {
  const url = practiceUrl("parent", "intention");
  expect(shareText("Intention", [base], url)).toBe(
    [
      "Intention",
      `${base.arabic.isnad} ${base.arabic.matn}`,
      base.english,
      "Sahih al-Bukhari 1 · Grade: Sahih",
      "https://sunnahcoach.com/parent/intention",
    ].join("\n\n"),
  );
});

test("shareText leaves out an empty chain and an empty grade", () => {
  const h = { ...base, arabic: { isnad: "", matn: base.arabic.matn }, grade: "ungraded" as const };
  const text = shareText("T", [h, { ...base, hadithNumber: "2" }], "u");
  expect(text.startsWith(`T\n\n${base.arabic.matn}\n\n`)).toBe(true);
  expect(text).toContain("Sahih al-Bukhari 1\n\n");
  expect(text).toContain("Sahih al-Bukhari 2 · Grade: Sahih");
  expect(text.endsWith("\n\nu")).toBe(true);
});
