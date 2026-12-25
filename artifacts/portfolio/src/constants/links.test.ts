import { describe, expect, it } from "vitest";
import { contacts } from "./contacts";
import { jobExperiences } from "./jobExperiences";
import { projects } from "./projects";

// A bare handle ("amayacrab") in a link field resolves against the current page and opens
// the 404 page, with nothing failing at build time.
describe("content links", () => {
  it.each([
    ["contacts", contacts.map((contact) => contact.url)],
    ["jobs", jobExperiences.flatMap((job) => job.url ?? [])],
    ["projects", projects.flatMap((project) => [project.url ?? [], project.repoUrl ?? [], project.orgUrl ?? [], project.storeUrl ?? []].flat())],
  ])("every link in %s is absolute", (_source, links) => {
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((link) => !/^(https:\/\/|mailto:)/.test(link))).toEqual([]);
  });

  // The page of a project is /projects/<id>. This one was renamed after its page was shared.
  it("/projects/koto-by-pingo still opens, now as Pingo Japonês", () => {
    expect(projects.find((project) => project.id === "koto-by-pingo")?.name).toBe("Pingo Japonês");
  });
});
