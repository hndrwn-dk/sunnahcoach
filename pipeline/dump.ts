import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import type { RawRow } from "../src/lib/types";

export type SqlValue = string | number | null;

const ESCAPES: Record<string, string> = {
  "0": "\0",
  n: "\n",
  r: "\r",
  t: "\t",
  b: "\b",
  Z: "\x1a",
};

const NUMERIC = /^-?\d+(\.\d+)?$/;

/**
 * Scans one parenthesised tuple starting at `start` (which must be `(`).
 * Returns the values and the index just past the closing `)`.
 */
function scanTuple(s: string, start: number): { values: SqlValue[]; end: number } {
  const values: SqlValue[] = [];
  let i = start + 1;
  for (;;) {
    while (s[i] === " ") i++;
    if (s[i] === "'") {
      let out = "";
      i++;
      for (;;) {
        if (i >= s.length) throw new Error(`Unterminated string at column ${start}`);
        const c = s[i];
        if (c === "\\") {
          const n = s[i + 1];
          if (n === undefined) throw new Error(`Unterminated string at column ${start}`);
          out += ESCAPES[n] ?? n;
          i += 2;
        } else if (c === "'") {
          if (s[i + 1] === "'") {
            out += "'";
            i += 2;
          } else {
            i++;
            break;
          }
        } else {
          out += c;
          i++;
        }
      }
      values.push(out);
    } else {
      const from = i;
      while (i < s.length && s[i] !== "," && s[i] !== ")") i++;
      const token = s.slice(from, i).trim();
      if (token === "NULL") values.push(null);
      else if (NUMERIC.test(token)) values.push(Number(token));
      else throw new Error(`Unexpected token "${token}" at column ${from}`);
    }
    while (s[i] === " ") i++;
    if (s[i] === ",") {
      i++;
      continue;
    }
    if (s[i] === ")") return { values, end: i + 1 };
    throw new Error(`Malformed tuple at column ${i}`);
  }
}

/** Parses the first tuple of a data line. Returns null when the line is not a data row. */
export function parseTuple(line: string): SqlValue[] | null {
  const s = line.trimStart();
  if (!s.startsWith("(")) return null;
  return scanTuple(s, 0).values;
}

/**
 * Yields every tuple on a line: either a bare data line `(...),` or an
 * extended `INSERT INTO ... VALUES (...),(...);` line.
 */
export function* parseTuples(line: string): Generator<SqlValue[]> {
  let i = 0;
  const s = line.trimStart();
  if (!s.startsWith("(")) {
    if (!s.startsWith("INSERT INTO")) return;
    const v = s.indexOf(" VALUES");
    if (v < 0) return;
    i = v + " VALUES".length;
  }
  for (;;) {
    while (s[i] === " " || s[i] === "\t") i++;
    if (s[i] !== "(") return;
    const { values, end } = scanTuple(s, i);
    yield values;
    i = end;
    while (s[i] === " ") i++;
    if (s[i] === ",") i++;
    else return;
  }
}

const str = (v: SqlValue): string => (v === null ? "" : String(v));
const strOrNull = (v: SqlValue): string | null => (v === null ? null : String(v));
const num = (v: SqlValue): number => {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) throw new Error(`Expected a number, got ${JSON.stringify(v)}`);
  return n;
};

export function toRawRow(values: SqlValue[]): RawRow {
  if (values.length !== 17) {
    throw new Error(`Expected 17 values in a HadithTable row, got ${values.length}`);
  }
  const v = values;
  return {
    collection: str(v[0]),
    bookNumber: str(v[1]),
    babID: num(v[2]),
    englishBabNumber: strOrNull(v[3]),
    arabicBabNumber: strOrNull(v[4]),
    hadithNumber: str(v[5]),
    ourHadithNumber: num(v[6]),
    arabicURN: num(v[7]),
    arabicBabName: strOrNull(v[8]),
    arabicText: strOrNull(v[9]),
    arabicGrade: str(v[10]),
    englishURN: num(v[11]),
    englishBabName: strOrNull(v[12]),
    englishText: strOrNull(v[13]),
    englishGrade: str(v[14]),
    lastUpdated: strOrNull(v[15]),
    xrefs: str(v[16]),
  };
}

/** Streams rows from a `.sql` or `.sql.gz` snapshot. */
export async function* readSnapshot(path: string): AsyncGenerator<RawRow> {
  const file = createReadStream(path);
  const input = path.endsWith(".gz") ? file.pipe(createGunzip()) : file;
  const lines = createInterface({ input, crlfDelay: Infinity });
  let lineNo = 0;
  for await (const line of lines) {
    lineNo++;
    try {
      for (const values of parseTuples(line)) yield toRawRow(values);
    } catch (e) {
      throw new Error(`${path}:${lineNo}: ${(e as Error).message}`);
    }
  }
}
