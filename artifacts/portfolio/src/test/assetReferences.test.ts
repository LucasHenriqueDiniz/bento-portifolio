import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { projects } from "../constants/projects";

const root = path.resolve(__dirname, "..", "..");

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(tsx?|css)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });

// Paths like "/projects/x.webp" written in the source are served from public/. A typo or a
// deleted file there shows up as a broken image in production and nowhere else.
const ASSET_PATH = /["'`](\/(?:projects|photos|gallery|timeline|banners|documents|svgs)\/[^"'`$]+\.(?:webp|png|jpe?g|svg|gif|mp4|pdf))["'`]/g;

describe("asset references", () => {
  it("every public asset path written in src exists in public/", () => {
    const missing: string[] = [];
    let checked = 0;
    for (const file of sourceFiles(path.join(root, "src"))) {
      for (const [, assetPath] of fs.readFileSync(file, "utf8").matchAll(ASSET_PATH)) {
        checked++;
        if (!fs.existsSync(path.join(root, "public", assetPath))) missing.push(`${path.relative(root, file)} -> ${assetPath}`);
      }
    }

    expect(checked).toBeGreaterThan(50);
    expect(missing).toEqual([]);
  });

  // The archive on the projects page shows these, by the project's id: the covers are up to 1.6 MB.
  it("every project of the archive with a cover has its small copy", () => {
    const missing = projects
      .filter(({ featured, image }) => !featured && image)
      .filter(({ id }) => !fs.existsSync(path.join(root, "public/projects/thumbs", `${id}.webp`)))
      .map(({ id }) => id);

    expect(missing).toEqual([]);
  });

  // public/_headers caches /assets/* for a year as immutable. That is only safe for Vite's
  // content-hashed output: a file placed in public/assets/ would keep its name when it changes.
  it("public/ has no assets/ folder, which _headers caches as immutable", () => {
    expect(fs.readFileSync(path.join(root, "public", "_headers"), "utf8")).toMatch(/^\/assets\/\*\r?\n\s+Cache-Control: .*immutable/m);
    expect(fs.existsSync(path.join(root, "public", "assets"))).toBe(false);
  });
});
