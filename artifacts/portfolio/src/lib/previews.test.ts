import { expect, it } from "vitest";
import { projects } from "@/constants";
import { voxelGame } from "@/constants/voxelGame";
// @ts-expect-error plain .mjs build script, no type declarations
import { readPreviews } from "../../scripts/previews.mjs";
import { previewFile, previewOf } from "./previews";
import previews from "./previews.json";
import { pageHead, projectSeo } from "./seo";

it("knows the pictures as they are: after changing one, run `pnpm --filter @workspace/portfolio previews`", () => {
  expect(previews).toEqual(readPreviews());
});

it("gives every page a picture it knows, at an address that has the hash of the file", () => {
  const pages = [...projects.flatMap((project) => projectSeo(project, "en").image ?? []), voxelGame.cover].map((image) => ({ image }));
  const addresses = [...pages, {}].flatMap((page) => (["pt", "en"] as const).map((lang) => new URL(pageHead(page, lang).image).pathname));

  expect(new Set(addresses).size).toBeGreaterThan(30);
  expect(addresses.filter((address) => !/-[\da-f]{8}\.(jpg|png)$/.test(address) || !previewFile(address))).toEqual([]);
});

it.each([
  ["/projects/previews/dropcut-00000000.jpg", "/projects/previews/dropcut.jpg"],
  ["/projects/previews/chimer-0.7.1.jpg", "/projects/previews/chimer.jpg"],
  [previewOf("/share/crab-beach-pt.png").address, "/share/crab-beach-pt.png"],
  ["/projects/previews/dropcut.jpg", undefined],
  ["/projects/previews/nobody-00000000.jpg", undefined],
  ["/gallery/dropcut-00000000.jpg", undefined],
])("finds the file behind %s", (address, file) => {
  expect(previewFile(address)).toBe(file);
});
