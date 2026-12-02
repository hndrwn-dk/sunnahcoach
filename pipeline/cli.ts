import { parseArgs } from "node:util";
import type { Grade } from "../src/lib/types";
import { loadPractices } from "../src/lib/content";
import { buildDb, openDb } from "./db";
import { syncContent } from "./sync";

const USAGE = `Usage:
  pnpm pipeline build-db <snapshot.sql.gz>
  pnpm pipeline find "<words>" [--collection x] [--limit n] [--all]
  pnpm pipeline sync`;

async function main(argv: string[]): Promise<void> {
  const [command, ...rest] = argv;
  switch (command) {
    case "build-db": {
      const snapshot = rest[0];
      if (!snapshot) throw new Error(USAGE);
      const { rows, snapshotDate } = await buildDb(snapshot);
      console.log(`${rows} rows (snapshot ${snapshotDate || "undated"})`);
      return;
    }
    case "find": {
      const { values, positionals } = parseArgs({
        args: rest,
        allowPositionals: true,
        options: {
          collection: { type: "string", multiple: true },
          limit: { type: "string" },
          all: { type: "boolean", default: false },
        },
      });
      const query = positionals.join(" ");
      if (!query) throw new Error(USAGE);
      const grades: Grade[] | undefined = values.all ? undefined : ["sahih", "hasan"];
      const db = openDb();
      try {
        const hits = db.search(query, {
          collections: values.collection,
          grades,
          limit: values.limit ? Number(values.limit) : 20,
        });
        for (const h of hits) {
          console.log(`${h.urn}  ${h.ref}  ${h.grade}  ${h.english.replace(/\s+/g, " ").slice(0, 120)}`);
        }
        if (hits.length === 0) console.log("No matches.");
      } finally {
        db.close();
      }
      return;
    }
    case "sync": {
      const practices = loadPractices();
      const db = openDb();
      try {
        const { hadithCount } = syncContent({ db, practices, outDir: "data", snapshotDate: db.snapshotDate() });
        console.log(`${practices.length} practices, ${hadithCount} hadith written to data/`);
      } finally {
        db.close();
      }
      return;
    }
    default:
      throw new Error(USAGE);
  }
}

main(process.argv.slice(2)).catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
