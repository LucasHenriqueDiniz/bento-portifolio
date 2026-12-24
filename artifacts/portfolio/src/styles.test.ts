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
