# Content review

Practices on Sunnah Coach are drafted and then checked editorially against their hadith by Tursina Labs. They have not been reviewed by a qualified scholar, and the About page says so. This document is for anyone checking a practice.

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
| `a-kind-word` | spouse, parent | family, society | bukhari:2989 | published |
| `asking-allah-in-the-last-third-of-the-night` | spouse, parent | wake, allah | bukhari:1145 | published |
| `asking-allahs-guidance-in-a-decision` | spouse, parent | allah | bukhari:6382 | published |
| `asking-permission-to-enter` | child, parent | home, family, society | bukhari:6245 | published |
| `best-to-your-family` | spouse | family | tirmidhi:3895 | published |
| `cleanliness-is-half-of-faith` | child, spouse, parent | wash, self, allah | muslim:223 | published |
| `controlling-anger` | child, spouse, parent | self, angry | bukhari:6114; bukhari:6116; bukhari:6115 | published |
| `drinking-in-three-breaths` | child, spouse, parent | eat, self | muslim:2028 b | published |
| `eating-with-the-right-hand` | child, spouse, parent | eat, self | bukhari:5376 | published |
| `entering-home-with-allahs-name` | child, spouse, parent | home, eat, family | muslim:2018 a | published |
| `entering-the-toilet` | child, spouse, parent | wash, self | bukhari:142 | published |
| `evening-remembrance` | spouse, parent | evening, allah | tirmidhi:3390 | published |
| `fairness-between-children` | parent | family | bukhari:2587 | published |
| `gentleness` | child, spouse, parent | family, society | muslim:2593 | published |
| `good-names-for-children` | parent | family, birth | muslim:2132 | published |
| `helping-at-home` | spouse, parent | home, family | bukhari:676 | published |
| `helping-someone-in-need` | child, spouse, parent | neighbours, society | bukhari:2442 | published |
| `honesty-in-buying-and-selling` | spouse, parent | work, society | bukhari:2110 | published |
| `honouring-your-parents` | child | family | bukhari:527; bukhari:5971 | published |
| `keeping-private-matters-private` | spouse | family | muslim:1437 a | published |
| `keeping-ties-of-kinship` | child, spouse, parent | family | bukhari:5988 | published |
| `kindness-to-animals` | child, parent | society | bukhari:2363 | published |
| `leaving-home-with-allahs-name` | child, spouse, parent | home, allah | abudawud:5095 | published |
| `making-your-parents-happy` | child | family | adab:13 | published |
| `mercy-and-affection-to-children` | parent | family | bukhari:5997; bukhari:5998 | published |
| `mercy-to-the-young-respect-for-elders` | child, spouse, parent | society, family | tirmidhi:1919 | published |
| `morning-and-evening-remembrance` | child, spouse, parent | morning, evening, allah | tirmidhi:3391; bukhari:6306 | published |
| `not-criticising-food` | child, spouse, parent | eat, self, family | bukhari:5409 | published |
| `not-overfilling-the-stomach` | child, spouse, parent | eat, self | tirmidhi:2380 | published |
| `overlooking-faults` | spouse | family | bukhari:6066; muslim:1468 b | published |
| `patience-when-loss-strikes` | spouse, parent | allah, sad, death | muslim:918 b | published |
| `paying-workers-promptly` | spouse, parent | work, society | ibnmajah:2443 | published |
| `performing-wudu-well` | child, spouse, parent | wash, allah, self | muslim:245 | published |
| `praising-allah-after-eating` | child, spouse, parent | eat, allah | muslim:2734 a; bukhari:5458 | published |
| `providing-for-your-family` | spouse, parent | work, family | bukhari:55 | published |
| `saying-bismillah-before-eating` | child, spouse, parent | eat, allah | ibnmajah:3264 | published |
| `seeking-forgiveness` | spouse, parent | evening, allah | tirmidhi:3577 | published |
| `seeking-refuge-when-stopping-somewhere` | child, spouse, parent | allah, travelling | muslim:2708 a | published |
| `sleeping-on-the-right-side` | child, spouse, parent | sleep, allah | bukhari:247 | published |
| `spreading-salam` | child, spouse, parent | society, neighbours, family | muslim:54 a | published |
| `striving-for-what-benefits-you` | spouse, parent | self, sad | muslim:2664 | published |
| `supplicating-for-your-children` | parent | family, allah | adab:32; bukhari:3371 | published |
| `teaching-children-to-pray` | parent | family, allah | abudawud:495 | published |
| `telling-the-truth` | child, spouse, parent | self, society | bukhari:6094 | published |
| `twelve-voluntary-rakahs` | spouse, parent | allah | muslim:728 c | published |
| `using-the-siwak` | child, spouse, parent | wash, self | bukhari:887 | published |
| `visiting-and-praying-for-the-sick` | child, spouse, parent | society, family, sick | bukhari:5649; bukhari:5675 | published |
| `waking-up-with-praise` | child, spouse, parent | wake, allah | bukhari:6312 | published |
| `wanting-good-for-others` | child, spouse, parent | society, family | bukhari:13 | published |
| `welcoming-a-newborn` | spouse, parent | family, birth | bukhari:5467 | published |
| `when-worried-or-sad` | child, spouse, parent | allah, sad, debt | bukhari:6369 | published |
| `who-greets-first` | child, spouse, parent | society | bukhari:6234 | published |

## Notes for the reviewer

- **Ungraded collections are not used.** In the sunnah.com data, Riyad as-Salihin, Hisn al-Muslim, Bulugh al-Maram, Forty Hadith and most of Mishkat al-Masabih have no grade. The grade rule therefore excludes them, and the same hadith are cited from Bukhari, Muslim, Al-Adab Al-Mufrad, Abu Dawud and Tirmidhi instead. The morning and evening words come from Jami` at-Tirmidhi.
- **`teaching-children-to-pray`** cites Abu Dawud 495. The hadith text also mentions striking children for prayer at ten, which the summary does not repeat. Please decide whether this hadith is the right one to show for this practice.
- **Chain of narration.** The Arabic text is split using sunnah.com's own markers. For some hadith, the part marked as chain also holds the start of the story (Bukhari 5376 is one), so it sits inside the collapsed "Chain of narration" section. The English text is always shown in full.
- **Grade labels** are shown exactly as the source gives them, for example "Hasan Sahih".

## Added from the earlier Sunnah Lifestyle Coach app

Seventeen practices were drafted from that app's daily actions and were checked editorially and published after the first 35. Only the action and its hadith reference were reused; each summary was rewritten from the hadith text in our data, and the app's lists of benefits and rewards were not carried over.

- Three are filed under what their hadith teaches, not the action the app attached it to: `seeking-refuge-when-stopping-somewhere` (Muslim 2708, was "morning adhkar"), `asking-allahs-guidance-in-a-decision` (Bukhari 6382, was "dua after prayers") and `striving-for-what-benefits-you` (Muslim 2664, was "exercise").
- One action was dropped: "fulfil contracts" cited Muslim 1623, which is about fairness between children.
- `seeking-forgiveness` cites Tirmidhi 3577, graded hasan. The hadith ends "even if he fled from battle", which the summary does not repeat.

## Not drafted

These were in the planned coverage but no sahih or hasan hadith in the data clearly supported them, or a suitable one was not found:

- **Speaking gently to parents (child).** No graded hadith found on gentle speech to parents specifically. `making-your-parents-happy` (Al-Adab Al-Mufrad 13) covers kindness to parents.
- **Supplication for one's spouse (spouse).** No graded hadith found with a supplication for one's spouse.
- **Being a good example (parent).** No graded hadith found that states this directly.

## Publishing a practice

1. Open the practice file in `content/practices/`.
2. Set `status: published` and `reviewedBy` to who checked it and in what capacity, for example `"Tursina Labs (editorial check, not a scholarly review)"`. Never write a value that implies a scholarly review that did not happen. A practice with `status: reviewed` also needs `reviewedBy`, but is not shown on the live site.
3. Run `pnpm pipeline sync` and `pnpm test`, commit, and open a pull request.

Only published practices appear on sunnahcoach.com. `reviewedBy` is a record in the repository and is not shown on the site.
