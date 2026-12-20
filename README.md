# Sunnah Coach

**Live the sunnah, one small practice at a time.**

[sunnahcoach.com](https://sunnahcoach.com) is a free website that shows how the Prophet ﷺ lived, as small practices you can try today. Choose who you are (a child, a husband or wife, or a parent) and you get practices for your day, your relationships and life's moments. Each practice links to the hadith behind it.

![Sunnah Coach home page: choose child, husband or wife, or parent](docs/screenshots/home-desktop.webp)

## How it works

![The four steps: pick who you are, follow your day, read the hadith, mark it done](docs/screenshots/workflow.webp)

1. **Pick who you are.** Child, husband or wife, or parent. Each has its own set of practices, written for that stage of life.
2. **Follow your day.** Practices are laid out from waking up to going to sleep, with tabs for relationships and situations. The part of the day you are in is marked *Now*.
3. **Read the hadith.** Each practice shows the hadith it comes from, in Arabic and English, with its grade and a link to the original on sunnah.com.
4. **Mark it done.** Tick off what you did today and build a daily streak. Your progress stays on your device: no account, no sign-up.

## What makes it trustworthy

- **Unaltered sources.** Hadith text comes word for word from the official sunnah.com data, and every practice links back to it.
- **Authentic narrations only.** Practices cite hadith graded sahih or hasan.
- **Kept up to date.** A scheduled check compares the cited hadith with sunnah.com twice a month, so corrections there are picked up here.
- **No rulings.** Sunnah Coach is an independent educational project. It is not affiliated with sunnah.com and does not issue fatwas; for a ruling, ask a qualified scholar.

## Run it yourself

You need Node 22 and pnpm.

```bash
pnpm install
```

```bash
pnpm dev
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run the site locally |
| `pnpm build` | Build the static site |
| `pnpm test` | Run the tests (Vitest) |
| `pnpm lint` | Lint |
| `pnpm typecheck` | Generate route types and type-check |
| `pnpm pipeline <command>` | Run the hadith data pipeline |

The site is fully static. It reads only `content/` (the practice write-ups, one Markdown file each) and `data/` (the cited hadith), and needs no secrets or network access to build.

## Updating the hadith data

`data/` is generated from the sunnah.com data snapshot. When the scheduled check finds a change, it opens an issue. To refresh:

1. Download <https://sunnah.com/HadithTable.sql.gz> in a browser.
2. On a new branch, run `pnpm refresh <path to HadithTable.sql.gz>`. It rebuilds a local database, re-checks every hadith that a practice cites, rewrites `data/` and runs the tests.
3. If `data/` changed, commit it and open a pull request.

If a cited hadith was removed, renumbered or regraded, the refresh stops, names each practice affected, and writes nothing. Fix those practices and run it again.

## Licences

- **Code** (everything outside `content/`, `data/` and `src/app/fonts/`): [MIT](LICENSE), © 2026 Tursina Labs. Copy, change and distribute it freely; keep the copyright notice.
- **Practice write-ups** (`content/`): [CC BY 4.0](content/LICENSE.md), © 2026 Tursina Labs. Reuse with credit to Tursina Labs.
- **Hadith text** (`data/hadith.json`, `data/meta.json`): taken unaltered from [sunnah.com](https://sunnah.com) and subject to sunnah.com's terms. It is not covered by this repository's licences; credit sunnah.com and check their terms before reusing it.
- **Quran font** (`src/app/fonts/kfgqpc-uthmanic-hafs.otf`): KFGQPC Uthmanic Script HAFS by the King Fahd Glorious Qur'an Printing Complex, distributed under its own terms of use. It is not covered by this repository's licences.
