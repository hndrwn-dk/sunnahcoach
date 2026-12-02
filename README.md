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

sunnah.com currently blocks automated downloads of the snapshot, so a person runs the refresh. On the 1st and 15th of each month the `Hadith refresh reminder` workflow opens an issue (or comments on the open one) as a reminder.

1. Download <https://sunnah.com/HadithTable.sql.gz> in a browser (about 20 MB).
2. On a new branch, run `pnpm refresh <path to HadithTable.sql.gz>`.
   This checks the file (at least 10 MB, valid gzip), rebuilds the local database in `.data/` (at least 40,000 rows), re-validates every curated hadith reference, rewrites `data/`, and runs the tests.
3. If `data/` changed, commit it (`chore(data): refresh hadith snapshot <snapshotDate>`) and open a pull request.

If a referenced hadith was removed, renumbered or regraded, the sync fails, names each practice affected, and writes nothing. Fix those practice files and run it again.

The snapshot and the SQLite database stay in `.data/`, which is never committed. Other pipeline commands:

- `pnpm pipeline build-db <snapshot>`: build `.data/hadith.sqlite`
- `pnpm pipeline find "<words>" [--collection x] [--limit n] [--all]`: search hadith (sahih and hasan only unless `--all`)
- `pnpm pipeline sync`: validate content and write `data/`

## Deployment

The site is deployed on Vercel (team "Tursina Lab Projects", project `sunnahcoach`), linked to this repository. The production branch is `main`.

- **Production** (`main`): <https://sunnahcoach.com>. Shows published practices only. `SHOW_DRAFTS` is not set.
- **Preview** (every other branch and pull request): `SHOW_DRAFTS=1` is set for the Preview environment only. Previews show every practice, a "Draft preview — not reviewed. Do not share." banner, `noindex`, an empty sitemap, and a robots file that disallows everything. Previews are behind Vercel Authentication.
- **Domains:** `sunnahcoach.com` is primary; `www.sunnahcoach.com` redirects to it (308). DNS is at Cloudflare with the Vercel records set to "DNS only".
- **Build:** framework Next.js, Node 22.x, `pnpm install` then `next build`. The build reads only `content/` and `data/`; it never calls sunnah.com.

No secrets are needed to build or run the site. The sunnah.com API key is not used in stage 1 and must never be added to the repository or to Vercel environment variables that reach the client.
