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
    const files = [
      ...Object.entries(PROGRAMS).flatMap(([id, { photos }]) => photos.map(({ file }) => [id, file])),
      ...[...FILM_PARTS.map(({ still }) => still), "film.mp4", "start.webp"].map((file) => ["dropcut", file]),
      ...WINDOWS.map(({ id }) => ["chimer", `${id}.webp`]),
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

  it("escapes the spaces in the name of the file", () => {
    const xp = WINDOWS.find(({ id }) => id === "xp")!;
    expect(soundUrl(xp.pack, xp.sounds.bin)).toMatch(/\/packs\/xp-real\/Windows%20XP%20Recycle\.wav$/);
  });

  it("draws a silent moment at the bottom and a loud one at the top", () => {
    const path = swellPath("090");
    expect(path).toMatch(/^M0 100L0 100\.0/);
    expect(path).toContain("Q500.0 4.0");
    expect(path).toMatch(/L1000 100Z$/);
  });
});
