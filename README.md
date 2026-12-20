# Sunnah Coach

Sunnah Coach (sunnahcoach.com) is an English-language website that shows how a Muslim lives by the sunnah at each stage of life. A visitor picks who they are (child, spouse or parent) and follows curated practices through the day, their relationships and life's situations. Every practice is backed by hadith taken unaltered from the official sunnah.com data snapshot, served from our own copy and linked back to sunnah.com, as sunnah.com's terms require. The site is independent of sunnah.com and does not issue religious rulings. See the [design spec](docs/superpowers/specs/2026-12-02-sunnah-coach-design.md).

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run the site locally |
| `pnpm test` | Run the tests (Vitest) |
| `pnpm build` | Build the static site (`next build`) |
| `pnpm lint` | Lint |
| `pnpm typecheck` | Generate route types and type-check |
| `pnpm pipeline <command>` | Run the data pipeline (`tsx pipeline/cli.ts`) |

Requires Node 22 and pnpm.

## Refreshing the hadith data

The site serves only `data/hadith.json` (the hadith that practices cite) and `data/meta.json`. These are generated from the official sunnah.com snapshot and must be refreshed at least once a month to pick up corrections.

sunnah.com currently blocks automated downloads of the snapshot, so a person runs the refresh. A scheduled check tells them when it is needed.

### Scheduled check against the sunnah.com API

On the 1st and 15th of each month the `Hadith refresh check` workflow runs `pnpm pipeline check-api`. It fetches every cited hadith from the sunnah.com API (one request to `/v1/hadiths/urns`, well under the key's 5 requests per second and 5,000 per day) and compares it with `data/hadith.json`: whether it still exists, its `collection:hadithNumber`, its English URN, its grade, its Arabic and English text and its chapter title.

The API is used only to detect changes, never as a data source, because it does not return the snapshot text unchanged. Its own code (`text_transform.py` in [sunnah-com/api](https://github.com/sunnah-com/api)) removes the `[matn]` and `[narrator]` markers that separate the chain from the saying, re-serialises the HTML, and rewrites English terms ("Allah's Apostle" becomes "Allah's Messenger (ﷺ)", "the Prophet" becomes "the Prophet (ﷺ)"). The check compares letters, diacritics and digits only and folds exactly those term rewrites on both sides, so they never count as a change.

- **No change:** nothing happens.
- **A change:** the workflow opens the "Hadith refresh due" issue (or comments on the open one) listing each difference and the practices it affects. Run the refresh below.
- **The check fails** (API unreachable, key missing or rejected): the workflow opens or comments on the "Hadith refresh failed" issue with a link to the run.

The check needs the repository secret `SUNNAH_API_KEY` (Settings → Secrets and variables → Actions). The key is used only by this workflow; it is never in the repository, the build or the site, and the site never calls sunnah.com. To run the check locally, set `SUNNAH_API_KEY` in your shell; exit code 0 means no change, 2 means changes were found (written to `--report <file>` if given), and 1 means the check failed.

### Running the refresh

1. Download <https://sunnah.com/HadithTable.sql.gz> in a browser (about 20 MB).
2. On a new branch, run `pnpm refresh <path to HadithTable.sql.gz>`.
   This checks the file (at least 10 MB, valid gzip), rebuilds the local database in `.data/` (at least 40,000 rows), re-validates every curated hadith reference, rewrites `data/`, and runs the tests.
3. If `data/` changed, commit it (`chore(data): refresh hadith snapshot <snapshotDate>`) and open a pull request.

If a referenced hadith was removed, renumbered or regraded, the sync fails, names each practice affected, and writes nothing. Fix those practice files and run it again.

The snapshot and the SQLite database stay in `.data/`, which is never committed. Other pipeline commands:

- `pnpm pipeline build-db <snapshot>`: build `.data/hadith.sqlite`
- `pnpm pipeline find "<words>" [--collection x] [--limit n] [--all]`: search hadith (sahih and hasan only unless `--all`)
- `pnpm pipeline sync`: validate content and write `data/`
- `pnpm pipeline check-api [--report <file>]`: compare the cited hadith with the sunnah.com API (needs `SUNNAH_API_KEY`)

## Deployment

The site is deployed on Vercel (team "Tursina Lab Projects", project `sunnahcoach`), linked to this repository. The production branch is `main`.

- **Production** (`main`): <https://sunnahcoach.com>. Shows published practices only. `SHOW_DRAFTS` is not set.
- **Preview** (every other branch and pull request): `SHOW_DRAFTS=1` is set for the Preview environment only. Previews show every practice, a "Draft preview — not reviewed. Do not share." banner, `noindex`, an empty sitemap, and a robots file that disallows everything. Previews are behind Vercel Authentication.
- **Domains:** `sunnahcoach.com` is primary; `www.sunnahcoach.com` redirects to it (308). DNS is at Cloudflare with the Vercel records set to "DNS only".
- **Build:** framework Next.js, Node 22.x, `pnpm install` then `next build`. The build reads only `content/` and `data/`; it never calls sunnah.com.

No secrets are needed to build or run the site. The sunnah.com API key is used only by the scheduled `Hadith refresh check` workflow, as the GitHub Actions secret `SUNNAH_API_KEY`. It must never be added to the repository or to any Vercel environment variable.

## Licences

- **Code** (everything outside `content/`, `data/` and `src/app/fonts/`): [MIT](LICENSE), © 2026 Tursina Labs. Copy, change and distribute it freely; keep the copyright notice.
- **Practice write-ups** (`content/`): [CC BY 4.0](content/LICENSE.md), © 2026 Tursina Labs. Reuse with credit to Tursina Labs.
- **Hadith text** (`data/hadith.json`, `data/meta.json`): taken unaltered from [sunnah.com](https://sunnah.com) and subject to sunnah.com's terms. It is not covered by this repository's licences; credit sunnah.com and check their terms before reusing it.
- **Quran font** (`src/app/fonts/kfgqpc-uthmanic-hafs.otf`): KFGQPC Uthmanic Script HAFS by the King Fahd Glorious Qur'an Printing Complex, distributed under its own terms of use. It is not covered by this repository's licences.
