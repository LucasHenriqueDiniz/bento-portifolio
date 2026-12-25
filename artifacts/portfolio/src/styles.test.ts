import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const src = __dirname;
const read = (file: string) => fs.readFileSync(path.join(src, file), "utf8");

// The server sends each page already written (scripts/prerender.mjs), and index.css is the only style that comes
// with it. What a page imports arrives with its code, and until then the page would show without it.
it("has the styles of every page in index.css", () => {
  const files = (fs.readdirSync(src, { recursive: true }) as string[]).filter((file) => /\.tsx?$/.test(file) && !/\.test\./.test(file));
  const late = files.filter((file) => file !== "main.tsx" && /^import ["'].*\.css["']/m.test(read(file)));

  // Not in the server HTML: the cinema of the gallery loads it on its own.
  expect(late).toEqual(["components/gallery/AboutCharacterCard.tsx"]);
});

// They all arrive together, so a class that two of them write goes to both: the last one in index.css wins, on the other's page.
it("has each class written by one part of the site only", () => {
  const files = (fs.readdirSync(path.join(src, "components"), { recursive: true }) as string[]).filter((file) => file.endsWith(".css"));
  const owners: Record<string, Set<string>> = {};
  for (const file of files) {
    const rules = read(path.join("components", file)).replace(/\/\*.*?\*\//gs, "");
    for (const [, name] of rules.matchAll(/(?:^|[};,{])\s*\.([a-z][\w-]*)/gi)) (owners[name] ??= new Set()).add(file.split(path.sep)[0]);
  }
  delete owners.dark;

  expect(Object.keys(owners).length).toBeGreaterThan(100);
  expect(Object.keys(owners).filter((name) => owners[name].size > 1)).toEqual([]);
});
