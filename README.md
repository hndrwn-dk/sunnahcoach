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
