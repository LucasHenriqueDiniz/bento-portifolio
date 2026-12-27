import fs from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

/** Test stand-in for D1: a SQLite in memory, with the site's own migrations applied. */
export function makeD1() {
  const sqlite = new DatabaseSync(":memory:");
  const folder = path.resolve(__dirname, "../../migrations");
  for (const file of fs.readdirSync(folder).sort()) sqlite.exec(fs.readFileSync(path.join(folder, file), "utf8"));
  const prepare = (sql: string) => ({
    bind: (...values: SQLInputValue[]) => ({
      all: async () => ({ results: sqlite.prepare(sql).all(...values) }),
      run: async () => void sqlite.prepare(sql).run(...values),
    }),
  });
  return { sqlite, prepare };
}
