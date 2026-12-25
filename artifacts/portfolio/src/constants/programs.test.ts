import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PROGRAM_PARTS } from "@/components/beach/programs";
import { swellPath } from "@/components/beach/programs/swell";
import { EVENTS, FILM_PARTS, PROGRAMS, WINDOWS, programFile, soundUrl } from "./programs";
import { projects } from "./projects";

const inPublic = (file: string) => fs.existsSync(path.resolve(__dirname, "../../public", file.slice(1)));

describe("the programs to install", () => {
  it("are projects with a download, a site, a code and a version", () => {
    const missing = Object.keys(PROGRAMS).filter((id) => {
      const project = projects.find((each) => each.id === id);
      return !project?.storeUrl || !project.url || !project.repoUrl || !project.release;
    });
    expect(missing).toEqual([]);
    expect(Object.keys(PROGRAM_PARTS).sort()).toEqual(Object.keys(PROGRAMS).sort());
  });

  // Their addresses are put together while the page runs, where the test of written addresses does not see them.
  it("have every picture and film in both languages", () => {
    const inTwoSizes = [
      ...Object.entries(PROGRAMS).flatMap(([id, { photos }]) => photos.map(({ file }) => [id, file])),
      ...WINDOWS.map(({ id }) => ["chimer", `${id}.webp`]),
    ];
    const files = [
      ...inTwoSizes.flatMap(([id, file]) => [[id, file], [id, file.replace(".webp", "-720.webp")]]),
      ...[...FILM_PARTS.map(({ still }) => still), "film.mp4", "start.webp"].map((file) => ["dropcut", file]),
    ].flatMap(([id, file]) => [programFile(id, "pt", file), programFile(id, "en", file)]);

    expect(files.length).toBeGreaterThan(30);
    expect(files.filter((file) => !inPublic(file))).toEqual([]);
  });
});

describe("the sounds of Chimer", () => {
  it("have a shape of thirty steps and a length", () => {
    const sounds = WINDOWS.flatMap(({ sounds }) => EVENTS.map((event) => sounds[event]));
    expect(sounds.every(([, ms, shape]) => ms > 100 && /^\d{30}$/.test(shape))).toBe(true);
  });

  it("are of the Windows its line promises, in both languages", () => {
    const { highlight, highlightEn } = projects.find(({ id }) => id === "chimer")!;
    const [last, ...others] = WINDOWS.map(({ label }) => label).reverse();
    const promised = others.reverse().join(", ");
    expect(highlight).toContain(`${promised} e ${last}`);
    expect(highlightEn).toContain(`${promised} and ${last}`);
  });

  it("escapes the spaces in the name of the file", () => {
    const xp = WINDOWS.find(({ id }) => id === "xp")!;
    expect(soundUrl(xp.pack, xp.sounds.bin)).toMatch(/\/packs\/xp-real\/Windows%20XP%20Recycle\.wav$/);
  });

  it("draws a loud moment high, and both ends flat on the sea", () => {
    expect(swellPath("090")).toBe("M0 100Q250.0 100.0 375.0 52.0Q500.0 4.0 625.0 52.0Q750.0 100.0 875.0 100.0L1000 100Z");
  });
});
