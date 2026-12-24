import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const ages = (page: string) => {
  const html = fs.readFileSync(path.resolve(__dirname, `../../public/teste-de-qi/${page}.html`), "utf8");
  return [...html.matchAll(/(\d+) anos|aged (?:<strong>)?(\d+)/g)].map(([, pt, en]) => Number(pt ?? en));
};

// The store links to the privacy page, and the app only takes ages from 16 up.
it("gives the same minimum age in the privacy policy and in the terms of the IQ test, in both languages", () => {
  expect({ privacy: ages("privacy"), terms: ages("terms") }).toEqual({ privacy: [16, 16], terms: [16, 16] });
});
