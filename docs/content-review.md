# Content review

Every practice on Sunnah Coach is drafted first and published only after a qualified reviewer has checked it. This document is for that reviewer.

## What to check

For each practice:

- The cited hadith really support the practice, and the summary says no more than they do.
- The summary gives no ruling. It should not say something is obligatory, forbidden, halal or haram.
- The child summary (where there is one) is accurate and suitable to read with a child.
- The practice is tagged for the right personas, times of day, relationships and situations.

The hadith text itself comes unaltered from the sunnah.com snapshot and is not edited here. Only sahih and hasan hadith can be cited; the sync refuses anything else.

## Opening the draft preview

- **Online:** every Vercel preview deployment shows drafts, with a "Draft preview — not reviewed. Do not share." banner. Use the preview link from the pull request.
- **Locally:** `SHOW_DRAFTS=1 pnpm build && pnpm start`, then open <http://localhost:3000>. Drafts also show their status next to their title.

Each practice page is at `/<persona>/<practice>`, for example `/child/telling-the-truth`.

## Practices

| Practice | Personas | Tags | Hadith | Status |
| --- | --- | --- | --- | --- |
| `a-kind-word` | spouse, parent | family, society | bukhari:2989 | draft |
| `asking-permission-to-enter` | child, parent | home, family, society | bukhari:6245 | draft |
| `best-to-your-family` | spouse | family | tirmidhi:3895 | draft |
| `controlling-anger` | child, spouse, parent | self, angry | bukhari:6114; bukhari:6116; bukhari:6115 | draft |
| `drinking-in-three-breaths` | child, spouse, parent | eat, self | muslim:2028 b | draft |
| `eating-with-the-right-hand` | child, spouse, parent | eat, self | bukhari:5376 | draft |
| `entering-home-with-allahs-name` | child, spouse, parent | home, eat, family | muslim:2018 a | draft |
| `entering-the-toilet` | child, spouse, parent | wash, self | bukhari:142 | draft |
| `evening-remembrance` | spouse, parent | evening, allah | tirmidhi:3390 | draft |
| `fairness-between-children` | parent | family | bukhari:2587 | draft |
| `good-names-for-children` | parent | family, birth | muslim:2132 | draft |
| `helping-at-home` | spouse, parent | home, family | bukhari:676 | draft |
| `honouring-your-parents` | child | family | bukhari:527; bukhari:5971 | draft |
| `keeping-private-matters-private` | spouse | family | muslim:1437 a | draft |
| `kindness-to-animals` | child, parent | society | bukhari:2363 | draft |
| `leaving-home-with-allahs-name` | child, spouse, parent | home, allah | abudawud:5095 | draft |
| `making-your-parents-happy` | child | family | adab:13 | draft |
| `mercy-and-affection-to-children` | parent | family | bukhari:5997; bukhari:5998 | draft |
| `mercy-to-the-young-respect-for-elders` | child, spouse, parent | society, family | tirmidhi:1919 | draft |
| `morning-and-evening-remembrance` | child, spouse, parent | morning, evening, allah | tirmidhi:3391; bukhari:6306 | draft |
| `not-criticising-food` | child, spouse, parent | eat, self, family | bukhari:5409 | draft |
| `overlooking-faults` | spouse | family | bukhari:6066; muslim:1468 b | draft |
| `performing-wudu-well` | child, spouse, parent | wash, allah, self | muslim:245 | draft |
| `praising-allah-after-eating` | child, spouse, parent | eat, allah | muslim:2734 a; bukhari:5458 | draft |
| `providing-for-your-family` | spouse, parent | work, family | bukhari:55 | draft |
| `sleeping-on-the-right-side` | child, spouse, parent | sleep, allah | bukhari:247 | draft |
| `spreading-salam` | child, spouse, parent | society, neighbours, family | muslim:54 a | draft |
| `supplicating-for-your-children` | parent | family, allah | adab:32; bukhari:3371 | draft |
| `teaching-children-to-pray` | parent | family, allah | abudawud:495 | draft |
| `telling-the-truth` | child, spouse, parent | self, society | bukhari:6094 | draft |
| `visiting-and-praying-for-the-sick` | child, spouse, parent | society, family, sick | bukhari:5649; bukhari:5675 | draft |
| `waking-up-with-praise` | child, spouse, parent | wake, allah | bukhari:6312 | draft |
| `wanting-good-for-others` | child, spouse, parent | society, family | bukhari:13 | draft |
| `welcoming-a-newborn` | spouse, parent | family, birth | bukhari:5467 | draft |
| `when-worried-or-sad` | child, spouse, parent | allah, sad, debt | bukhari:6369 | draft |

## Notes for the reviewer

- **Ungraded collections are not used.** In the sunnah.com data, Riyad as-Salihin, Hisn al-Muslim, Bulugh al-Maram, Forty Hadith and most of Mishkat al-Masabih have no grade. The grade rule therefore excludes them, and the same hadith are cited from Bukhari, Muslim, Al-Adab Al-Mufrad, Abu Dawud and Tirmidhi instead. The morning and evening words come from Jami` at-Tirmidhi.
- **`teaching-children-to-pray`** cites Abu Dawud 495. The hadith text also mentions striking children for prayer at ten, which the summary does not repeat. Please decide whether this hadith is the right one to show for this practice.
- **Chain of narration.** The Arabic text is split using sunnah.com's own markers. For some hadith, the part marked as chain also holds the start of the story (Bukhari 5376 is one), so it sits inside the collapsed "Chain of narration" section. The English text is always shown in full.
- **Grade labels** are shown exactly as the source gives them, for example "Hasan Sahih".

## Not drafted

These were in the planned coverage but no sahih or hasan hadith in the data clearly supported them, or a suitable one was not found:

- **Speaking gently to parents (child).** No graded hadith found on gentle speech to parents specifically. `making-your-parents-happy` (Al-Adab Al-Mufrad 13) covers kindness to parents.
- **Supplication for one's spouse (spouse).** No graded hadith found with a supplication for one's spouse.
- **Being a good example (parent).** No graded hadith found that states this directly.

## Publishing a practice

1. Open the practice file in `content/practices/`.
2. Set `status: published` and `reviewedBy: <reviewer's name>`. A practice with `status: reviewed` also needs `reviewedBy`, but is not shown on the live site.
3. Run `pnpm pipeline sync` and `pnpm test`, commit, and open a pull request.

Only published practices appear on sunnahcoach.com. The About page lists the names given in `reviewedBy`.
