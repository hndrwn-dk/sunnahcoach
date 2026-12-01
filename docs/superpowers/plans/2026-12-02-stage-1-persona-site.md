# Sunnah Coach Stage 1 (Persona Site) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship sunnahcoach.com as a statically generated site where a visitor picks a persona (child, spouse, parent) and reads curated sunnah practices, each backed by hadith taken unaltered from the sunnah.com snapshot.

**Architecture:** A Node pipeline parses the official `HadithTable.sql.gz` snapshot into a local SQLite file (not committed), validates the hadith references in `content/practices/*.md`, and writes only the referenced hadith to `data/hadith.json` (committed). Next.js reads `content/` and `data/hadith.json` at build time and generates every page statically. A monthly GitHub Action re-runs the pipeline and commits any change, which redeploys on Vercel.

**Tech Stack:** Node 22, pnpm, TypeScript (strict), Next.js App Router (latest stable), Vitest, zod, gray-matter, better-sqlite3 (pipeline only), tsx, plain CSS with custom properties, GitHub Actions, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-02-sunnah-coach-design.md`

## Global Constraints

- Hadith Arabic and English text is never rewritten. The only permitted changes are the mechanical cleanups defined in Task 3.
- No sunnah.com API key anywhere in the repository, the build, or client code. Stage 1 does not call `api.sunnah.com`.
- The site never fetches from sunnah.com at request time. Outbound links to sunnah.com are fine.
- Production shows only practices with `status: published`. Drafts appear only when `SHOW_DRAFTS=1`.
- Curated practices may reference only hadith whose normalised grade is `sahih` or `hasan`.
- English only for interface and summaries. Arabic hadith text renders right-to-left with `lang="ar"`.
- Every page footer states: "Sunnah Coach is independent and not affiliated with sunnah.com. It does not issue religious rulings."
- Commits are authored as `Hendrawan Daryono Karso <hndrwn.dk@gmail.com>` with no AI trailers or co-author lines.
- Never commit the snapshot or the SQLite file. `.data/` is gitignored.
- Persona ids: `child`, `spouse`, `parent`. Time ids: `wake`, `wash`, `morning`, `eat`, `work`, `home`, `evening`, `sleep`. Relationship ids: `allah`, `self`, `family`, `neighbours`, `society`. Situation ids: `angry`, `sad`, `sick`, `travelling`, `debt`, `blessed`, `birth`, `death`.

## Review Focus

1. A snapshot row whose text contains quotes, backslashes, parentheses, commas or newlines inside a string must parse into exactly 17 fields (Task 2).
2. A content reference whose URN no longer exists, or whose `collection:hadithNumber` no longer matches, must fail the sync with the practice file name in the message, and must leave `data/hadith.json` untouched (Task 5).
3. An unrecognised grade label must map to `other`, never to `sahih` or `hasan`, and must block that hadith from curated use (Tasks 3 and 5).
4. A visitor with storage disabled or blocked must still be able to pick a persona and browse; nothing may throw (Task 7).
5. A draft practice must not appear in production output anywhere: persona pages, static params, or the sitemap (Tasks 6 and 9).

## File Structure

```
content/
  personas.yaml                 persona definitions (id, title, blurb)
  practices/<slug>.md           one practice per file, front matter + body
data/
  hadith.json                   referenced hadith only, generated, committed
  meta.json                     { snapshotDate, generatedAt, hadithCount }, generated, committed
pipeline/
  dump.ts                       snapshot row parser
  clean.ts                      text cleanup and grade normalisation
  db.ts                         build and query the local SQLite file
  sync.ts                       validate references, write data/*.json
  cli.ts                        `build-db`, `find`, `sync` commands
src/lib/
  types.ts                      shared types
  vocab.ts                      persona/time/relationship/situation ids and labels
  collections.ts                collection display names, sunnah.com URL builder
  content.ts                    load and validate personas and practices
  site.ts                       page-level queries used by routes
  persona-store.ts              remember the chosen persona on the device
src/app/                        routes (Tasks 7 to 9)
src/components/                 HadithCard, PracticeList, PersonaPicker, SiteFooter
tests/                          mirrors pipeline/ and src/lib/
.github/workflows/ci.yml        test + build on every push
.github/workflows/refresh.yml   monthly snapshot refresh
```

---

### Task 1: Project scaffold and CI

**Files:**
- Create: `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.gitignore`, `.nvmrc`, `src/app/layout.tsx`, `src/app/page.tsx`, `tests/smoke.test.ts`, `.github/workflows/ci.yml`
- Modify: `README.md`

**Interfaces:**
- Produces: scripts `pnpm test` (vitest run), `pnpm build` (next build), `pnpm lint`, `pnpm typecheck` (tsc --noEmit), `pnpm pipeline <command>` (tsx pipeline/cli.ts). Path alias `@/*` → `src/*`.

- [ ] **Step 1:** Create the Next.js App Router project with TypeScript strict mode, no Tailwind, `src/` directory, pnpm. `.nvmrc` = `22`. `.gitignore` includes `.data/`, `.next/`, `node_modules/`, `.env*`.
- [ ] **Step 2:** Add Vitest with `tests/**/*.test.ts` and the `@` alias. Write `tests/smoke.test.ts` asserting `1 + 1 === 2`.
- [ ] **Step 3:** Run `pnpm test`. Expected: 1 passed.
- [ ] **Step 4:** Replace the default home page with a placeholder that renders `<h1>Sunnah Coach</h1>`. Run `pnpm build`. Expected: build succeeds.
- [ ] **Step 5:** Add `.github/workflows/ci.yml`: on push and pull_request, Node 22, `pnpm install --frozen-lockfile`, then `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- [ ] **Step 6:** README: one paragraph on what the site is, data source and terms (link the spec), and the commands above.
- [ ] **Step 7:** Commit: `chore: scaffold Next.js app, tests and CI`.

### Task 2: Snapshot row parser

**Files:**
- Create: `src/lib/types.ts`, `pipeline/dump.ts`, `tests/pipeline/dump.test.ts`, `tests/fixtures/sample.sql`

**Interfaces:**
- Produces:
  ```ts
  // src/lib/types.ts
  export interface RawRow {
    collection: string; bookNumber: string; babID: number;
    englishBabNumber: string | null; arabicBabNumber: string | null;
    hadithNumber: string; ourHadithNumber: number; arabicURN: number;
    arabicBabName: string | null; arabicText: string | null; arabicGrade: string;
    englishURN: number; englishBabName: string | null; englishText: string | null;
    englishGrade: string; lastUpdated: string | null; xrefs: string;
  }
  // pipeline/dump.ts
  export function parseTuple(line: string): (string | number | null)[] | null; // null when the line is not a data row
  export function toRawRow(values: (string | number | null)[]): RawRow;        // throws if values.length !== 17
  export function readSnapshot(path: string): AsyncGenerator<RawRow>;          // accepts .sql or .sql.gz
  ```

Data rows are lines that start with `('`, one tuple per line, ending in `),` or `);`. Strings are single-quoted with MySQL escapes: `\'`, `\"`, `\\`, `\n`, `\r`, `\t`, `\0`, and `''` for a quote. Unquoted `NULL` is null. Unquoted numerics become numbers.

- [ ] **Step 1:** Build `tests/fixtures/sample.sql` with the real dump header lines, one `INSERT INTO \`HadithTable\` VALUES` line, and five data rows: one plain row (bukhari 1, URN 100010); one whose English text contains `\'`, `\"`, a literal `),` and `\n`; one with `NULL` in `englishBabNumber` and `last_updated`; one with `hadithNumber` `'8 a'` and English grade `Da’if` (collection tirmidhi); and the final row ending in `);`.
- [ ] **Step 2:** Write failing tests:
  ```ts
  expect(parseTuple("-- comment")).toBeNull();
  expect(parseTuple("INSERT INTO `HadithTable` VALUES")).toBeNull();
  const v = parseTuple(`('bukhari','1',1.00,'1','1','1',1,100010,'a','b','صحيح',10,'c','It\\'s \\"x\\"), ok\\n','Sahih','2021-03-04 23:36:31',''),`)!;
  expect(v).toHaveLength(17);
  expect(v[2]).toBe(1); expect(v[7]).toBe(100010);
  expect(v[13]).toBe('It\'s "x"), ok\n');
  expect(parseTuple("('a','1',1.00,NULL,NULL,'1',1,2,NULL,NULL,'',3,NULL,NULL,'',NULL,'');")![3]).toBeNull();
  expect(() => toRawRow([1, 2, 3])).toThrow(/17/);
  const rows = []; for await (const r of readSnapshot('tests/fixtures/sample.sql')) rows.push(r);
  expect(rows).toHaveLength(5);
  expect(rows[3].hadithNumber).toBe('8 a');
  ```
- [ ] **Step 3:** Run `pnpm test tests/pipeline/dump.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 4:** Implement `pipeline/dump.ts` as a single-pass character scanner (no regex over whole lines, no `split(',')`). `readSnapshot` streams with `node:readline`, gunzipping when the path ends in `.gz`.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6:** Commit: `feat(pipeline): parse snapshot rows`.

### Task 3: Text cleanup and grade normalisation

**Files:**
- Create: `pipeline/clean.ts`, `src/lib/collections.ts`, `tests/pipeline/clean.test.ts`, `tests/lib/collections.test.ts`
- Modify: `src/lib/types.ts`

**Interfaces:**
- Consumes: `RawRow`.
- Produces:
  ```ts
  // src/lib/types.ts
  export type Grade = 'sahih' | 'hasan' | 'daif' | 'other' | 'ungraded';
  export interface Hadith {
    urn: number;            // arabicURN
    englishUrn: number;
    collection: string;
    hadithNumber: string;
    ref: string;            // `${collection}:${hadithNumber}`
    chapter: string;        // cleaned englishBabName, '' when null
    arabic: { isnad: string; matn: string };
    english: string;
    grade: Grade;
    gradeLabel: string;     // original English label, trimmed; '' when empty
    lastUpdated: string | null;
  }
  // pipeline/clean.ts
  export function cleanEnglish(text: string | null): string;
  export function parseArabic(text: string | null): { isnad: string; matn: string };
  export function normalizeGrade(label: string, collection: string): Grade;
  export function toHadith(row: RawRow): Hadith;
  // src/lib/collections.ts
  export const COLLECTION_TITLES: Record<string, string>; // all 15 snapshot collections
  export function collectionTitle(id: string): string;     // falls back to the id
  export function hadithUrl(h: Pick<Hadith, 'englishUrn'>): string; // `https://sunnah.com/urn/${englishUrn}`
  ```

Rules:
- `cleanEnglish`: remove `<p>`, `</p>`, `<br>` variants; turn each run of whitespace containing two or more newlines into one paragraph break (`\n\n`); collapse every other whitespace run to one space; trim. No other character changes.
- `parseArabic`: `isnad` = inner text of `[prematn]…[/prematn]`, `matn` = inner text of `[matn]…[/matn]`. Replace `[narrator …]X[/narrator]` with `X`. Collapse whitespace, trim. With no markers, `isnad` is `''` and `matn` is the whole cleaned text.
- `normalizeGrade` (case-insensitive, on the label with brackets and parentheses stripped): empty → `sahih` when collection is `bukhari` or `muslim`, else `ungraded`. Contains `da'if`, `da’if`, `daif`, `weak`, `maudu`, `munkar`, `shadh` → `daif`. Otherwise contains `hasan` → `hasan` (so `Hasan Sahih` is `hasan`). Otherwise contains `sahih` or `qawi` → `sahih`. Anything else → `other`. The weak check runs first.
- `COLLECTION_TITLES`: bukhari "Sahih al-Bukhari", muslim "Sahih Muslim", nasai "Sunan an-Nasa'i", abudawud "Sunan Abi Dawud", tirmidhi "Jami` at-Tirmidhi", ibnmajah "Sunan Ibn Majah", mishkat "Mishkat al-Masabih", riyadussalihin "Riyad as-Salihin", ahmad "Musnad Ahmad", adab "Al-Adab Al-Mufrad", shamail "Ash-Shama'il Al-Muhammadiyah", bulugh "Bulugh al-Maram", hisn "Hisn al-Muslim", forty "Forty Hadith", virtues "Virtues of the Qur'an".

- [ ] **Step 1:** Write failing tests:
  ```ts
  expect(cleanEnglish("Narrated 'Umar:\n<p>\n\n     I heard\n     him say x.\n<p>\n\n\n")).toBe("Narrated 'Umar:\n\nI heard him say x.");
  expect(cleanEnglish(null)).toBe('');
  expect(parseArabic('[prematn]حَدَّثَنَا [narrator id="1" role="first" tooltip="t"]الْحُمَيْدِيُّ[/narrator] قَالَ[/prematn][matn]إِنَّمَا الأَعْمَالُ[/matn]'))
    .toEqual({ isnad: 'حَدَّثَنَا الْحُمَيْدِيُّ قَالَ', matn: 'إِنَّمَا الأَعْمَالُ' });
  expect(parseArabic('نص بلا علامات')).toEqual({ isnad: '', matn: 'نص بلا علامات' });
  const g = (l: string, c = 'tirmidhi') => normalizeGrade(l, c);
  expect(g('Sahih')).toBe('sahih'); expect(g('sahih')).toBe('sahih');
  expect(g('Sahih (Darussalam)]')).toBe('sahih'); expect(g('Qawi (Darussalam)]')).toBe('sahih');
  expect(g('Hasan Sahih')).toBe('hasan'); expect(g('lts isnad is Hasan]')).toBe('hasan');
  expect(g('Da’if')).toBe('daif'); expect(g('Maudu’')).toBe('daif'); expect(g('Munkar')).toBe('daif');
  expect(g('Da’if; its isnad is Sahih')).toBe('daif');
  expect(g('No data')).toBe('other');
  expect(g('')).toBe('ungraded'); expect(g('', 'bukhari')).toBe('sahih'); expect(g('', 'muslim')).toBe('sahih');
  expect(hadithUrl({ englishUrn: 10 })).toBe('https://sunnah.com/urn/10');
  expect(collectionTitle('riyadussalihin')).toBe('Riyad as-Salihin');
  expect(collectionTitle('unknown')).toBe('unknown');
  ```
  Plus one `toHadith` test on the fixture's first row asserting `urn === 100010`, `ref === 'bukhari:1'`, `grade === 'sahih'`, `gradeLabel === 'Sahih'`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `pipeline/clean.ts` and `src/lib/collections.ts`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Open `https://sunnah.com/urn/10` and `https://sunnah.com/urn/1700010` in a browser and confirm each shows the matching hadith (Bukhari 1, Riyad as-Salihin 1). If `/urn/` links do not resolve, stop and report; do not guess another URL scheme.
- [ ] **Step 6:** Commit: `feat(pipeline): clean hadith text and normalise grades`.

### Task 4: Local database and lookup commands

**Files:**
- Create: `pipeline/db.ts`, `pipeline/cli.ts`, `tests/pipeline/db.test.ts`

**Interfaces:**
- Consumes: `readSnapshot`, `toHadith`, `Hadith`.
- Produces:
  ```ts
  // pipeline/db.ts
  export const DB_PATH = '.data/hadith.sqlite';
  export async function buildDb(snapshotPath: string, dbPath?: string): Promise<{ rows: number; snapshotDate: string }>;
  export function openDb(dbPath?: string): HadithDb;
  export interface HadithDb {
    getByUrn(urn: number): Hadith | undefined;
    search(query: string, opts?: { collections?: string[]; grades?: Grade[]; limit?: number }): Hadith[];
    close(): void;
  }
  ```
  `snapshotDate` is the max `lastUpdated` date across rows, as `YYYY-MM-DD`.
- CLI: `pnpm pipeline build-db <snapshot>` prints row count; `pnpm pipeline find "<words>" [--collection x] [--limit n]` prints `urn  ref  grade  first 120 chars of english` per line, restricted to sahih and hasan unless `--all`.

- [ ] **Step 1:** Write failing tests that build a DB from `tests/fixtures/sample.sql` into a temp directory and assert: `rows === 5`; `getByUrn(100010)!.ref === 'bukhari:1'`; `getByUrn(999)` is undefined; `search('intentions')` returns the Bukhari 1 row; `search('intentions', { grades: ['daif'] })` is empty; building twice into the same path replaces the data (row count stays 5).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with better-sqlite3: one `hadith` table keyed by `urn` storing the `Hadith` fields, and an FTS5 table over `english` and `chapter`. Build inside one transaction, into a temp file renamed over `dbPath` on success.
- [ ] **Step 4:** Implement `pipeline/cli.ts` with the two commands.
- [ ] **Step 5:** Run tests. Expected: PASS.
- [ ] **Step 6:** Run `pnpm pipeline build-db <path to real HadithTable.sql.gz>`. Expected: `44896 rows` (the count for the 19 June 2026 snapshot; a newer snapshot may differ slightly).
- [ ] **Step 7:** Commit: `feat(pipeline): local hadith database and find command`.

### Task 5: Content schema, loader and sync

**Files:**
- Create: `src/lib/vocab.ts`, `src/lib/content.ts`, `pipeline/sync.ts`, `content/personas.yaml`, `content/practices/eating-with-the-right-hand.md`, `tests/lib/content.test.ts`, `tests/pipeline/sync.test.ts`, `tests/fixtures/content/…`
- Modify: `pipeline/cli.ts`

**Interfaces:**
- Consumes: `HadithDb`, `Hadith`, `Grade`.
- Produces:
  ```ts
  // src/lib/vocab.ts
  export const PERSONAS = ['child', 'spouse', 'parent'] as const;
  export const TIMES = ['wake','wash','morning','eat','work','home','evening','sleep'] as const;
  export const RELATIONSHIPS = ['allah','self','family','neighbours','society'] as const;
  export const SITUATIONS = ['angry','sad','sick','travelling','debt','blessed','birth','death'] as const;
  export type PersonaId = typeof PERSONAS[number]; // likewise TimeId, RelationshipId, SituationId
  export const LABELS: Record<string, string>;     // display label for every id above
  // src/lib/content.ts
  export interface HadithRef { urn: number; ref: string }
  export interface Practice {
    slug: string; title: string; summary: string; body: string;
    personas: PersonaId[]; times: TimeId[]; relationships: RelationshipId[]; situations: SituationId[];
    personaSummary: Partial<Record<PersonaId, string>>;
    hadith: HadithRef[];            // at least one
    status: 'draft' | 'reviewed' | 'published';
    reviewedBy?: string;
  }
  export interface Persona { id: PersonaId; title: string; blurb: string }
  export function loadPractices(dir?: string): Practice[];  // throws with the file name on any invalid file
  export function loadPersonas(file?: string): Persona[];
  // pipeline/sync.ts
  export function syncContent(opts: { db: HadithDb; practices: Practice[]; outDir: string; snapshotDate: string }): { hadithCount: number };
  ```
- Files written by `syncContent`: `data/hadith.json` (`Record<string, Hadith>` keyed by URN, keys sorted numerically, 2-space indent, trailing newline) and `data/meta.json` (`{ snapshotDate, generatedAt, hadithCount }`).
- CLI: `pnpm pipeline sync` loads practices, opens the DB, runs `syncContent` into `data/`.

Practice file format:
```md
---
title: Eating with the right hand
summary: Say the name of Allah, eat with your right hand, and eat from what is nearest to you.
personas: [child, spouse, parent]
times: [eat]
relationships: [self]
situations: []
personaSummary:
  child: Before you eat, say "Bismillah". Use your right hand and take the food closest to you.
hadith:
  - urn: 0000000
    ref: "riyadussalihin:000"
status: draft
---
Optional longer explanation in Markdown.
```
`slug` is the file name without `.md` and must match `^[a-z0-9]+(-[a-z0-9]+)*$`. A practice needs at least one persona and at least one of times, relationships or situations. `reviewedBy` is required when status is `reviewed` or `published`.

`syncContent` rules, all-or-nothing: collect every problem across all practices, then throw one error listing each as `<slug>: <problem>` and write nothing. Problems: URN not found; `ref` does not equal the row's `ref`; grade is not `sahih` or `hasan`; Arabic `matn` or English text is empty. Draft practices are validated and included too.

- [ ] **Step 1:** Write failing loader tests against fixture files: a valid file loads with defaults (`situations: []`, `personaSummary: {}`); unknown persona id throws mentioning the file name; missing `hadith` throws; bad slug throws; `status: published` without `reviewedBy` throws; practice with no times, relationships or situations throws.
- [ ] **Step 2:** Write failing sync tests using a DB built from `tests/fixtures/sample.sql`: a practice referencing URN 100010 with `ref: "bukhari:1"` writes `hadith.json` containing key `"100010"` and `meta.json` with `hadithCount: 1`; wrong `ref` throws `/eating.*ref/` and writes no files; unknown URN throws and writes no files; a reference to a fixture row graded `Da’if` throws `/grade/`; two bad practices produce one error naming both slugs; running twice yields byte-identical `hadith.json`.
- [ ] **Step 3:** Run. Expected: FAIL.
- [ ] **Step 4:** Implement `vocab.ts`, `content.ts` (gray-matter + zod), `sync.ts`, and the `sync` CLI command.
- [ ] **Step 5:** Write `content/personas.yaml` with child ("I'm a child", "Good manners for every part of your day, to read with your mum or dad."), spouse ("I'm a husband or wife", "How the Prophet ﷺ lived with his family, and how to bring that home."), parent ("I'm a parent", "Raising children with mercy, fairness and good example.").
- [ ] **Step 6:** Use `pnpm pipeline find "eat right hand" --collection riyadussalihin` to pick a sahih hadith on eating with the right hand, fill its real `urn` and `ref` into `content/practices/eating-with-the-right-hand.md`, and run `pnpm pipeline sync`. Expected: `data/hadith.json` with one entry.
- [ ] **Step 7:** Run all tests. Expected: PASS.
- [ ] **Step 8:** Commit: `feat: content schema, loader and hadith sync`.

### Task 6: Site queries

**Files:**
- Create: `src/lib/site.ts`, `tests/lib/site.test.ts`

**Interfaces:**
- Consumes: `loadPractices`, `loadPersonas`, `data/hadith.json`, `data/meta.json`, vocab.
- Produces:
  ```ts
  export interface PracticeView { practice: Practice; summary: string; hadith: Hadith[] } // summary already resolved for the persona
  export interface PersonaView {
    persona: Persona;
    day: { time: TimeId; practices: PracticeView[] }[];                    // in TIMES order, empty groups omitted
    relationships: { relationship: RelationshipId; practices: PracticeView[] }[];
    situations: { situation: SituationId; practices: PracticeView[] }[];
  }
  export function visiblePractices(): Practice[];                 // published only, or all when SHOW_DRAFTS=1
  export function getPersonaView(id: PersonaId): PersonaView;
  export function getPracticeView(persona: PersonaId, slug: string): PracticeView | undefined; // undefined if hidden or not tagged for that persona
  export function allPracticePaths(): { persona: PersonaId; slug: string }[];
  export function getMeta(): { snapshotDate: string; generatedAt: string; hadithCount: number };
  export const showDrafts: boolean;
  ```
  Every function accepts an optional injected `{ practices, personas, hadith }` source as its last argument so tests do not touch the real `content/`.

- [ ] **Step 1:** Write failing tests with in-memory practices: a draft is excluded by default and included with `SHOW_DRAFTS=1`; `getPersonaView('child')` uses `personaSummary.child` when present and `summary` otherwise; groups follow `TIMES` order and omit empty ones; a practice tagged with two times appears under both; `getPracticeView('parent', slug)` is undefined for a practice tagged only `child`; `allPracticePaths()` contains no draft slugs by default; a practice whose URN is missing from the hadith source throws `/run pipeline sync/`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `src/lib/site.ts`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: persona and practice queries`.

### Task 7: Shell, design tokens and persona picker

**Files:**
- Create: `src/app/globals.css`, `src/components/SiteFooter.tsx`, `src/components/PersonaPicker.tsx`, `src/lib/persona-store.ts`, `tests/lib/persona-store.test.ts`
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`

**Interfaces:**
- Consumes: `loadPersonas`, `PersonaId`.
- Produces:
  ```ts
  // src/lib/persona-store.ts
  export const STORAGE_KEY = 'sunnahcoach.persona';
  export function readPersona(storage?: Pick<Storage, 'getItem'>): PersonaId | null; // null on missing, invalid value, or any thrown error
  export function writePersona(id: PersonaId, storage?: Pick<Storage, 'setItem'>): void; // swallows errors
  ```
- `PersonaPicker` (client component): renders one link per persona to `/<id>`; on click calls `writePersona`. After mount, if `readPersona()` returns a value, shows "Continue as <title>" above the list. Works as plain links with JavaScript disabled.

Design rules (from the spec's look-and-feel call):
- Tokens as CSS custom properties on `:root`, with a `prefers-color-scheme: dark` override: background, surface, text, secondary text, hairline, accent. One accent colour, a deep green. Text contrast at least 4.5:1 in both themes.
- English: `font: 100%/1.5 system-ui, sans-serif`. Headings tighten: `line-height: 1.1; letter-spacing: -0.02em`. Sizes in `rem`.
- Arabic: `Noto Naskh Arabic` via `next/font/google` (self-hosted at build), `line-height: 2`, `font-size: 1.375rem`, `direction: rtl`.
- Content column max width `40rem`, generous vertical spacing, no card borders heavier than a hairline.
- Press feedback on links and buttons: `:active { transform: scale(0.97); transition: transform 100ms ease-out; }`. Inside `@media (prefers-reduced-motion: reduce)` remove transforms. No other animation in stage 1.
- Tap targets at least 44 by 44 CSS pixels.

- [ ] **Step 1:** Write failing `persona-store` tests: returns null when storage is empty; returns `'child'` after `writePersona('child')`; returns null for a stored `'pirate'`; returns null when `getItem` throws; `writePersona` does not throw when `setItem` throws.
- [ ] **Step 2:** Run. Expected: FAIL. Implement. Run. Expected: PASS.
- [ ] **Step 3:** Build `globals.css`, `layout.tsx` (html `lang="en"`, metadata title template `%s · Sunnah Coach`, description from the spec's intent sentence), `SiteFooter` with the exact footer sentence from Global Constraints plus links to `/about`, and the home page: `<h1>Who are you?</h1>`, one intro sentence, `PersonaPicker`.
- [ ] **Step 4:** Run `pnpm build` then `pnpm start`; check the home page at 375px and 1280px widths in light and dark themes. Expected: three persona links, footer sentence present, no horizontal scroll.
- [ ] **Step 5:** Commit: `feat: site shell, design tokens and persona picker`.

### Task 8: Persona page and practice page

**Files:**
- Create: `src/app/[persona]/page.tsx`, `src/app/[persona]/[slug]/page.tsx`, `src/components/PracticeList.tsx`, `src/components/HadithCard.tsx`, `src/components/DraftBanner.tsx`, `src/app/not-found.tsx`

**Interfaces:**
- Consumes: `getPersonaView`, `getPracticeView`, `allPracticePaths`, `showDrafts`, `collectionTitle`, `hadithUrl`, `LABELS`, `PERSONAS`.
- Produces: routes `/<persona>` and `/<persona>/<slug>`, both with `generateStaticParams` and `dynamicParams = false`.

Requirements:
- `/<persona>`: `<h1>` persona title, then three sections headed "Your day", "Your relationships", "Situations". Each lists its groups with the group label as `<h3>` and each practice as a link showing title and resolved summary. A section with no practices is omitted. A "Change" link returns to `/`.
- `/<persona>/<slug>`: `<h1>` practice title, resolved summary as the lead paragraph, body Markdown rendered below it, then one `HadithCard` per hadith. Breadcrumb back to the persona page. `generateMetadata` sets title to the practice title and description to the resolved summary. Canonical URL is the `parent` variant if the practice is tagged `parent`, else the first persona in `PERSONAS` order it is tagged with.
- `HadithCard`: Arabic block (`lang="ar" dir="rtl"`) showing `matn`, with `isnad` inside a collapsed `<details>` labelled "Chain of narration" when non-empty; English text split into `<p>` on blank lines; a reference line `{collectionTitle} {hadithNumber}`; the grade as text (`gradeLabel`, or "Sahih" when the label is empty and the grade is `sahih`); and a link "View on sunnah.com" to `hadithUrl`, with `rel="noopener"`. Text is rendered as text nodes only; never `dangerouslySetInnerHTML`.
- `DraftBanner`: when `showDrafts` is true, every page shows "Draft preview — not reviewed. Do not share." and the layout emits `<meta name="robots" content="noindex">`; a practice with status other than `published` also shows its status next to its title.

- [ ] **Step 1:** Implement the components and routes.
- [ ] **Step 2:** Run `SHOW_DRAFTS=1 pnpm build`. Expected: output lists `/child`, `/spouse`, `/parent` and `/<persona>/eating-with-the-right-hand` for all three.
- [ ] **Step 3:** Run `pnpm build` with no env. Expected: the three persona routes build, no practice routes (the seed practice is a draft), and each persona page renders an empty-state line "Content for this persona is being reviewed."
- [ ] **Step 4:** With `SHOW_DRAFTS=1 pnpm build && pnpm start`, open the practice page at 375px: Arabic is right-aligned in the Arabic typeface, the chain is collapsed, the sunnah.com link opens the same hadith, the draft banner shows.
- [ ] **Step 5:** Commit: `feat: persona and practice pages`.

### Task 9: About page, SEO files and installability

**Files:**
- Create: `src/app/about/page.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/app/icon.svg`, `public/sw.js`, `src/components/RegisterSW.tsx`, `tests/lib/sitemap.test.ts`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `getMeta`, `allPracticePaths`, `PERSONAS`, `showDrafts`.
- Produces: `/about`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, a service worker at `/sw.js`.

Requirements:
- `/about` sections, in order: what the site is; "Where the hadith come from" (sunnah.com snapshot, `snapshotDate` shown as "Data last refreshed: <date>", refreshed monthly, text shown as provided with only formatting cleaned); "How grades are shown" (only sahih and hasan are used; the original label is displayed); "Review" (names the reviewers from `reviewedBy` values across published practices, or "Content review is in progress." when there are none); "Not a source of rulings" (ask a qualified scholar); "Independent of sunnah.com".
- Sitemap: `/`, `/about`, each persona page, each canonical practice URL only. `https://sunnahcoach.com` as the base. When `showDrafts` is true the sitemap is empty and robots disallows everything.
- Manifest: name "Sunnah Coach", short_name "Sunnah Coach", `display: standalone`, `start_url: /`, theme and background colours from the tokens, the SVG icon plus 192 and 512 PNG icons.
- Service worker: on fetch of a same-origin GET navigation, network first, fall back to cache; cache successful page responses and static assets. No precache list. Registered only in production and only when `showDrafts` is false.

- [ ] **Step 1:** Write a failing sitemap test with injected sources: includes `/parent/x` once for a practice tagged `[child, parent]`; excludes drafts; returns `[]` when drafts are shown.
- [ ] **Step 2:** Run. Expected: FAIL. Implement the routes. Run. Expected: PASS.
- [ ] **Step 3:** `pnpm build && pnpm start`. Load `/`, `/parent`, `/about`; go offline in dev tools; reload `/parent`. Expected: it renders from cache. Lighthouse "Installable" passes.
- [ ] **Step 4:** Commit: `feat: about page, sitemap and installable app shell`.

### Task 10: Monthly refresh workflow

**Files:**
- Create: `.github/workflows/refresh.yml`, `pipeline/refresh.sh`
- Modify: `README.md`

**Interfaces:**
- Consumes: `pnpm pipeline build-db`, `pnpm pipeline sync`.

Requirements:
- Triggers: `schedule: cron '17 3 1,15 * *'` (1st and 15th, so one failed run still leaves the data under a month old) and `workflow_dispatch`.
- `pipeline/refresh.sh` (`set -euo pipefail`): download `https://sunnah.com/HadithTable.sql.gz` to `.data/` with `curl --fail --retry 3`; fail if the file is under 10 MB; `pnpm pipeline build-db`; fail if the row count is under 40,000; `pnpm pipeline sync`; `pnpm test`.
- Workflow: run the script; if `git status --porcelain data/` is non-empty, commit `data/` as `chore(data): refresh hadith snapshot <snapshotDate>` authored as Hendrawan (Global Constraints) and push to `main`. `permissions: contents: write, issues: write`.
- On any failure: open (or comment on an existing open) issue titled "Hadith refresh failed" with the last 50 lines of the log. Nothing is committed on failure.

- [ ] **Step 1:** Write `pipeline/refresh.sh` and run it locally. Expected: exits 0, `data/meta.json` has today's `generatedAt`.
- [ ] **Step 2:** Temporarily point a practice at URN `1` and run the script. Expected: non-zero exit, error names the practice, `git status data/` is clean. Revert.
- [ ] **Step 3:** Add the workflow. Document the refresh in the README.
- [ ] **Step 4:** Commit: `ci: scheduled hadith snapshot refresh`. After merge, trigger the workflow once by hand. Expected: green run, with a data commit only if the snapshot changed.

### Task 11: Draft content for the three personas

**Files:**
- Create: `content/practices/*.md` (about 30 files), `docs/content-review.md`

**Interfaces:**
- Consumes: the practice file format (Task 5), `pnpm pipeline find`, `pnpm pipeline sync`.

Coverage to draft, every practice `status: draft`:
- Day, shared by all three personas where it fits: waking and its supplication; using the toilet; wudu; morning remembrance; eating (name of Allah, right hand, what is nearest, not criticising food, thanking Allah after); drinking; leaving and entering the home; greeting with salam; evening remembrance; sleeping (wudu, right side, supplication).
- Child: obeying and honouring parents; speaking gently to parents; telling the truth; sharing and generosity; kindness to animals; respect for elders and mercy to the young; asking permission before entering.
- Spouse: the best of you is best to his family; kind speech; helping at home; controlling anger; not searching for faults; supplication for one's spouse; keeping private matters private.
- Parent: mercy and affection toward children; fairness between children; teaching prayer; good names and supplication for children; being a good example; providing for the family as charity.
- Situations: angry; sad; sick; a birth.

Rules for drafting:
- Each practice cites one to three hadith found with `pnpm pipeline find`, graded sahih or hasan. Prefer Riyad as-Salihin, Al-Adab Al-Mufrad, Bukhari, Muslim, Shama'il, Hisn al-Muslim.
- `summary` is one or two sentences stating only what the cited hadith support. No rulings (no "must", "obligatory", "forbidden", "haram", "halal"). No hadith wording inside quotation marks in summaries; the hadith card carries the text.
- `personaSummary.child` uses short sentences and everyday words, and speaks to the child directly.
- If no sahih or hasan hadith in the data clearly supports a listed practice, leave it out and list it in `docs/content-review.md` under "Not drafted".

- [ ] **Step 1:** Draft the practice files. Run `pnpm pipeline sync`. Expected: exits 0.
- [ ] **Step 2:** Write `docs/content-review.md` for the reviewer: how to open the draft preview, a table of every practice (slug, personas, hadith refs), the "Not drafted" list, and how a practice becomes published (set `status: published` and `reviewedBy`).
- [ ] **Step 3:** Run `pnpm test` and `SHOW_DRAFTS=1 pnpm build`. Expected: both pass; each persona page shows all three sections populated.
- [ ] **Step 4:** Commit: `content: draft practices for child, spouse and parent`.

### Task 12: Deployment wiring

**Files:**
- Modify: `README.md`

Requirements:
- Vercel project `sunnahcoach` linked to `hndrwn-dk/sunnahcoach`, production branch `main`.
- Preview deployments set `SHOW_DRAFTS=1` (Vercel environment variable scoped to Preview). Production does not set it.
- Domains: `sunnahcoach.com` primary, `www.sunnahcoach.com` redirecting to it. DNS at Cloudflare set to "DNS only" for the Vercel records.

- [ ] **Step 1:** Set the Preview-scoped `SHOW_DRAFTS=1` variable. Push a branch. Expected: the preview URL shows the draft banner and populated persona pages.
- [ ] **Step 2:** Merge to `main`. Expected: production at `https://sunnahcoach.com` shows the home page; persona pages show the "being reviewed" empty state until practices are published.
- [ ] **Step 3:** Record the deployment setup in the README. Commit: `docs: deployment notes`.
