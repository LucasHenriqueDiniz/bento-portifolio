import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { causes } from "./causes";
import { projects } from "./projects";

describe("the projects with a donate page of their own", () => {
  it.each(causes)("$slug is a project that is on the air, with a picture for the link preview", ({ project: id }) => {
    const project = projects.find((one) => one.id === id);
    expect(project?.url).toBeTruthy();
    expect(fs.existsSync(path.resolve(__dirname, `../../public/projects/previews/${id}.jpg`))).toBe(true);
  });

  it("have each an address of its own, that is easy to say", () => {
    expect(new Set(causes.map(({ slug }) => slug)).size).toBe(causes.length);
    expect(causes.filter(({ slug }) => !/^[a-z-]+$/.test(slug))).toEqual([]);
  });
});
