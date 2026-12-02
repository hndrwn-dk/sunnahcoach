import { describe, expect, test } from "vitest";
import { parseTuple, parseTuples, readSnapshot, toRawRow } from "../../pipeline/dump";

describe("parseTuple", () => {
  test("returns null for non-data lines", () => {
    expect(parseTuple("-- comment")).toBeNull();
    expect(parseTuple("INSERT INTO `HadithTable` VALUES")).toBeNull();
  });

  test("parses quotes, escapes, numbers and a literal ), inside a string", () => {
    const v = parseTuple(`('bukhari','1',1.00,'1','1','1',1,100010,'a','b','صحيح',10,'c','It\\'s \\"x\\"), ok\\n','Sahih','2021-03-04 23:36:31',''),`)!;
    expect(v).toHaveLength(17);
    expect(v[2]).toBe(1);
    expect(v[7]).toBe(100010);
    expect(v[13]).toBe('It\'s "x"), ok\n');
  });

  test("unquoted NULL is null", () => {
    expect(parseTuple("('a','1',1.00,NULL,NULL,'1',1,2,NULL,NULL,'',3,NULL,NULL,'',NULL,'');")![3]).toBeNull();
  });

  test("handles doubled quotes, backslashes and control escapes", () => {
    const v = parseTuple(String.raw`('a''b','c\\d','e\tf\rg\0h')`)!;
    expect(v).toEqual(["a'b", "c\\d", "e\tf\rg\0h"]);
  });

  test("throws on an unterminated string", () => {
    expect(() => parseTuple("('abc")).toThrow();
  });
});

describe("parseTuples", () => {
  test("reads several tuples on one extended INSERT line", () => {
    const rows = [...parseTuples("INSERT INTO `T` VALUES ('a',1),('b),(',2);")];
    expect(rows).toEqual([["a", 1], ["b),(", 2]]);
  });
});

describe("toRawRow", () => {
  test("throws unless there are 17 values", () => {
    expect(() => toRawRow([1, 2, 3])).toThrow(/17/);
  });
});

describe("readSnapshot", () => {
  test("streams every row of the fixture", async () => {
    const rows = [];
    for await (const r of readSnapshot("tests/fixtures/sample.sql")) rows.push(r);
    expect(rows).toHaveLength(5);
    expect(rows[0].arabicURN).toBe(100010);
    expect(rows[0].englishURN).toBe(10);
    expect(rows[1].englishText).toBe('It\'s "x"), ok\nsecond line, with commas (and parens) and a backslash \\ here');
    expect(rows[2].englishBabNumber).toBeNull();
    expect(rows[2].lastUpdated).toBeNull();
    expect(rows[3].hadithNumber).toBe("8 a");
    expect(rows[3].englishGrade).toBe("Da’if");
    expect(rows[4].collection).toBe("adab");
  });
});
