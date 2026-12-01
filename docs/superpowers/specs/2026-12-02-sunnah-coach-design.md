# Sunnah Coach — Design

Date: 2026-12-02 · Owner: Hendrawan Daryono Karso · Site: sunnahcoach.com

## Intent

An English-language website that shows how a Muslim lives by the sunnah of the Prophet Muhammad ﷺ at each stage of life, from childhood to old age and from waking up to going back to sleep, with every practice backed by a hadith from sunnah.com.

A visitor starts by choosing who they are (a child, a spouse, a parent and so on). The site then shows the day, the relationships and the situations that matter for that person.

It is organised around life, not around books. A visitor arrives with a question such as "how should I eat?" or "how do I speak to my parents?" and lands on a page that answers it with the relevant adab and the hadith behind it.

**Who it is for:** English-reading Muslims worldwide who want practical guidance, not a hadith reference library.

**Why this and not a hadith app:** plain hadith readers already exist in large numbers. A separate mobile app and a feature inside Quran Offline were both considered and dropped. No legitimate Indonesian translation source was available, so the project is English-only and global.

## Goals, non-goals, anti-goals

**Goals**

- A visitor chooses a persona and can follow one full day of sunnah practice written for that persona, step by step.
- Each practice has its own page that can be found by search engines and shared as a link.
- Every practice shows its hadith in Arabic and English, with grade, reference and a link back to sunnah.com.
- Later: free-text search over the hadith, then an AI question-and-answer feature whose only source is our hadith database.
- Later still: a public API so other developers can use the life-topic curation.

**Non-goals**

- A complete hadith library or reader. sunnah.com already is one.
- Languages other than English (Arabic source text is shown alongside).
- A native mobile app. The site is installable to a phone home screen instead.
- User accounts, comments or community features.

**Anti-goals** (the project has failed if any of these happen, even if it works)

- A hadith is shown with wording that did not come from the sunnah.com data, including anything written or altered by an AI model.
- The site or the AI gives a ruling (fatwa) or presents one hadith as the final word on a legal question.
- Weak or fabricated hadith are presented as guidance without their grade being clear.
- sunnah.com's usage terms are broken, for example by exposing the API key or serving visitors from their API.

## Constraints

**From sunnah.com's message to the key holder**

- Their API is not meant to serve other apps in production. We fetch the data and serve it from our own copy, which they recommend.
- The API key must never be shipped with the site.
- The key is capped at 5 requests per second and 5,000 per day.
- Data must be refreshed at least once a month to pick up corrections.
- An official snapshot is available at `https://sunnah.com/HadithTable.sql.gz`.

**Facts about the snapshot (checked on the copy dated 19 June 2026)**

- One table, `HadithTable`, 17 columns, 44,896 rows across 15 collections: bukhari, muslim, nasai, abudawud, tirmidhi, ibnmajah, mishkat, riyadussalihin, ahmad, adab, shamail, bulugh, hisn, forty, virtues. It is not everything on sunnah.com.
- Arabic and English only.
- `arabicURN` is the primary key and is unique. `englishURN` is unique.
- `(collection, hadithNumber)` is **not** unique (130 duplicate pairs, in tirmidhi, forty, bulugh, ibnmajah, nasai) and `hadithNumber` is often not a plain number (`8 a`, `815b`, `272, 273`).
- About 8,800 rows have an empty English grade, and grade labels are inconsistent (`Sahih`, `sahih`, `Sahih (Darussalam)]`, `Hasan Sahih`, `Da’if`, `Maudu’`, `Munkar`, `Shadh`).
- Arabic text carries markup: `[prematn]…[/prematn]`, `[matn]…[/matn]` and `[narrator id="…" role="…" tooltip="…"]…[/narrator]`. English text carries stray `<p>` tags and hard line breaks. One row has empty English text.
- The table has book numbers but no book or collection display names.
- Each row has a `last_updated` timestamp.

**Collections that carry most of the daily-life material:** Riyad as-Salihin (1,896), Al-Adab Al-Mufrad (1,185), Shama'il Muhammadiyah (402), Hisn al-Muslim (268), Bulugh al-Maram (378), plus Bukhari and Muslim.

**Religious care**

- Practice selection and the short adab summaries need review by a qualified teacher before the site is opened to the public.
- Not yet confirmed with sunnah.com: using the data for AI question-and-answer, and re-serving hadith text through our own public API. Needed before stages 3 and 4, not before stage 1.

## Approaches

Picked: a website built in stages, with the curated persona site first and the public API last.

| Approach | What it gives | What it costs | Outcome |
| --- | --- | --- | --- |
| Staged website: persona site, then search, then AI, then API | Each stage is useful alone; curation becomes the base that makes search and AI accurate | AI arrives later | Picked |
| Everything at launch | A bigger first impression | Curation, review and AI safeguards all land at once; highest risk of a wrong answer on day one | Not picked |
| AI chat as the front door | Fastest to build, little curation | Quality rests entirely on the AI; the "one day with the sunnah" flow is lost | Not picked |

**Web or mobile:** web was picked. People find this kind of guidance through search engines and share it as links, the AI feature needs a connection anyway, and corrections go live without app-store review. Given up: daily reminders and full offline use. A mobile app can follow later on the same data if returning visitors justify it.

## Design

The site is a curated layer on top of our own copy of the sunnah.com hadith data. Visitors are always served from our copy, never from sunnah.com's API.

### What a visitor sees

- **Home:** "Who are you?" The visitor picks a persona. The choice is remembered on their device and can be changed at any time. No account is needed.
- **Persona page:** three ways in. *Your day* (wake, wash, morning, eat, work or study, come home, evening, sleep), *Your relationships* (Allah, yourself, family, neighbours, society) and *Situations* (angry, sad, sick, travelling, in debt, blessed, a birth, a death).
- **Practice page:** a short plain-English summary, then the hadith behind it: Arabic text, English text, grade, reference (collection and number) and a link to the same hadith on sunnah.com. The summary is written for the chosen persona. The hadith is identical for everyone.
- **About and sources:** where the data comes from, the date of the last refresh, how grades are shown, who reviewed the content, a statement that the site is independent of sunnah.com, and a clear note that the site does not issue rulings.

### Personas

The first release has three personas that together make one household: **child**, **spouse** and **parent**. The adab collections are strongest on family life, the three share most of their practices, and a family can use the site together.

| Persona | Covers | Release |
| --- | --- | --- |
| Child (about 7 to 12) | Manners toward parents and teachers, eating, sleeping, play, honesty, sharing. Simple wording, meant to be read with a parent | First |
| Spouse | Rights and duties, how to speak, handling anger, the home | First |
| Parent | Raising children, fairness between them, teaching, supplication for them | First |
| Teenager | Friendship, guarding speech, study, respecting parents through disagreement | Later |
| Young adult | Seeking knowledge, first income, choosing a spouse | Later |
| Worker and trader | Honesty, trust, debt, treating staff | Later |
| Son or daughter of ageing parents | Dutifulness, care, patience | Later |
| Elder | Old age, illness, bequests, preparing for the end of life | Later |
| New Muslim | The basics, one step at a time | Later |

Hadith rarely address children directly. For the child persona the hadith text stays exactly as it is and we write the simple explanation, which makes review of that persona the most demanding.

### Content model

- **Hadith:** one record per snapshot row, cleaned for display. The chain of narration and the saying itself are kept separately, using the `[prematn]` and `[matn]` markers.
- **Practice:** one adab, written once, with a short description and one or more hadith references. This is the unit of the library.
- **Tags on each practice:** persona (one or more), time of day, relationship, situation. "Manners of eating" is one practice that appears for child, spouse and parent.
- **Persona wording:** a practice can carry a separate summary per persona. Where none is written, the general summary is used.
- **Review status** on each practice: draft, reviewed, published. Only published content is shown on the production site.

Curation lives in files in the repository, one per practice. A hadith reference is sunnah.com's own `arabicURN` plus a human-readable `collection:hadithNumber` that must match the row. The URN is the identity because `(collection, hadithNumber)` is not unique in the data. A refresh that removes or renumbers a referenced hadith fails loudly.

### Grades

- Grade labels are normalised into a fixed set: sahih, hasan, daif, other, ungraded. The original label is kept and shown.
- Curated practices use sahih and hasan hadith only. Hadith from Bukhari and Muslim count as sahih where the grade column is empty.
- Search and AI retrieval use the same filter by default.

### Data pipeline

1. Download the official snapshot.
2. Parse it into a local database and clean the text: strip stray HTML, parse the Arabic markup, normalise grades.
3. Check every curated reference still resolves and passes the grade rule. A failure stops the run and is reported.
4. Write the referenced hadith to a data file in the repository and rebuild the site.

This runs on a schedule at least once a month.

### Search (stage 2)

A visitor types a question in plain words and gets a ranked list of hadith, each shown exactly as on a practice page. No generated text. Matching is by meaning (an embedding of the English text plus its chapter title) combined with ordinary keyword matching.

### AI question and answer (stage 3)

1. The question goes through the same search to retrieve hadith.
2. The model writes a short answer using only those hadith and cites each one it relies on.
3. The cited hadith are displayed in full from our data beneath the answer.

Rules the build must enforce:

- Hadith text on screen always comes from our data. The model's answer may refer to a hadith only by its id, and the page renders the text.
- If retrieval finds nothing relevant, the answer says so. The model does not answer from its own knowledge.
- Questions asking for a ruling get the related hadith and a suggestion to ask a qualified scholar, not a verdict.
- Every answer carries a visible note that it is an AI summary and not a religious ruling.
- Usage is rate-limited per visitor, with a daily spending cap.

### Public API (stage 4, deferred)

Read-only endpoints for personas, practices with their hadith references, and search. Whether responses include hadith text or only references and links depends on sunnah.com's answer.

## Stages

| Stage | What ships | Done when |
| --- | --- | --- |
| 1. Persona site | Snapshot pipeline, monthly refresh, the persona entry with three personas, the day path, practice pages, About and sources, installable to a phone home screen | The child, spouse and parent personas are reviewed and published, and a refresh run passes end to end |
| 2. Search | Plain-language search returning hadith only | Test questions for each published practice return its curated hadith near the top |
| 3. AI Q&A | Cited answers over the search results, with the rules above | A written set of test questions passes, including ruling-type and off-topic questions that must be declined |
| 4. Public API | Keyed, rate-limited read-only API with documentation | sunnah.com has answered on text redistribution, and the response format follows that answer |

## Calls made by Claude (correct any of them)

- **Stack:** Next.js on Vercel, pages generated at build time.
- **Stage 1 has no hosted database.** The pipeline builds a local SQLite file from the snapshot and commits only the referenced hadith as a JSON data file. Postgres with pgvector arrives with stage 2, when search needs it.
- **Stage 1 does not call the sunnah.com API.** Collection display names are a small static table. The key is first needed if book names are added.
- **Curation as files in the repository,** not an admin screen.
- **Sahih and hasan only** on curated pages, with Bukhari and Muslim treated as sahih where the grade is empty.
- **Drafting:** Claude drafts practice summaries and proposes hadith from the data. Nothing is published until a person has reviewed it.
- **Look and feel:** follows Apple's design principles. Typography-led and calm, restrained motion that respects the reduced-motion setting, system fonts for English, a proper Arabic typeface with right-to-left layout for hadith text, light and dark themes.

## Open questions for Hendrawan

- Who reviews the content before the site is opened to the public?
- Is Sunnah Coach presented under Tursina Labs or as its own brand?
- Send sunnah.com one short message asking about AI question-and-answer use and public API redistribution.
