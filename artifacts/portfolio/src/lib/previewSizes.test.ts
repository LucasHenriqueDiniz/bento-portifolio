import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { projects } from "@/constants";
import { voxelGame } from "@/constants/voxelGame";
import { sizeOfPreview } from "./previewSizes";
import { pageHead, projectSeo } from "./seo";

/** The width and the height written in a PNG or in a JPEG. */
const measure = (file: Buffer): [number, number] => {
  if (file.toString("latin1", 1, 4) === "PNG") return [file.readUInt32BE(16), file.readUInt32BE(20)];
  let at = 2;
  // A JPEG is a row of blocks, each with its length. The size is in the one called C0, C1 or C2.
  while (![0xc0, 0xc1, 0xc2].includes(file[at + 1])) at += 2 + file.readUInt16BE(at + 2);
  return [file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)];
};

it("says the real size of every picture of a link preview", () => {
  const pictures = [
    ...projects.flatMap((project) => projectSeo(project, "en").image ?? []),
    voxelGame.cover,
    ...(["pt", "en"] as const).map((lang) => new URL(pageHead({}, lang).image).pathname),
  ];

  expect(pictures.length).toBeGreaterThan(30);
  expect(pictures.map((picture) => [picture, ...sizeOfPreview(picture)])).toEqual(
    pictures.map((picture) => [picture, ...measure(fs.readFileSync(path.resolve(__dirname, "../../public", picture.slice(1))))])
  );
});
