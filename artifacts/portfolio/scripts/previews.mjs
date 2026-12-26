import { createHash } from "crypto";
import { readdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The width and the height written in a PNG or in a JPEG. */
const measure = (file) => {
  if (file.toString("latin1", 1, 4) === "PNG") return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
  let at = 2;
  // A JPEG is a row of blocks, each with its length. The size is in the one called C0, C1 or C2.
  while (![0xc0, 0xc1, 0xc2].includes(file[at + 1])) at += 2 + file.readUInt16BE(at + 2);
  return { width: file.readUInt16BE(at + 7), height: file.readUInt16BE(at + 5) };
};

/** Every picture of a link preview, by its address, with a piece of its hash and its size. */
export function readPreviews() {
  const inFolder = (folder) => readdirSync(path.join(root, "public", folder)).map((name) => `/${folder}/${name}`);
  const pictures = [...inFolder("projects/previews"), ...inFolder("share"), "/games/voxel-zombie/capa.jpg"].filter((name) => /\.(jpg|png)$/.test(name));
  return Object.fromEntries(
    pictures.sort().map((picture) => {
      const file = readFileSync(path.join(root, "public", picture));
      return [picture, { hash: createHash("sha256").update(file).digest("hex").slice(0, 8), ...measure(file) }];
    })
  );
}

/** Writes them where src/lib/previews.ts reads. The build does it too, so what is published always follows the files. */
export function writePreviews() {
  const lines = Object.entries(readPreviews()).map(([picture, about]) => `  ${JSON.stringify(picture)}: ${JSON.stringify(about)}`);
  writeFileSync(path.join(root, "src/lib/previews.json"), `{\n${lines.join(",\n")}\n}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) writePreviews();
