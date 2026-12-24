import { describe, expect, it } from "vitest";
import { projects } from "@/constants";
import { SHOWCASE } from "@/constants/showcase";
import { NO_FILTER, SHELF, SHOWN, filterFromSearch, filterToSearch, find, neighbors, widen } from "./shelf";

const ids = (list: { id: string }[]) => list.map(({ id }) => id);

describe("the shelf", () => {
  it("has every project once, the ones on show first and in their order", () => {
    expect(ids(SHELF).sort()).toEqual(ids(projects).sort());
    expect(ids(SHELF).slice(0, SHOWCASE.length)).toEqual(SHOWCASE);
  });

  it("puts on show only projects there are, and few enough to look at", () => {
    expect(ids(find(NO_FILTER, "pt"))).toEqual(SHOWCASE);
    expect(ids(SHOWN).filter((id) => !ids(projects).includes(id))).toEqual([]);
    expect(SHOWN.length).toBeLessThanOrEqual(14);
  });
});

describe("find", () => {
  it("keeps the order of the shelf", () => {
    const software = find({ kind: "software", query: "" }, "pt");
    expect(software).toEqual(SHELF.filter(({ category }) => category === "software"));
  });

  it("finds without accents and in any order of words", () => {
    expect(ids(find({ kind: "all", query: "qi teste" }, "pt"))).toContain("teste-de-qi");
    expect(ids(find({ kind: "all", query: "LOGICA" }, "pt"))).toContain("teste-de-qi");
  });

  it("joins the kind and the words", () => {
    const both = find({ kind: "software", query: "tauri" }, "en");
    expect(both.length).toBeGreaterThan(0);
    expect(both.every(({ category, techStack }) => category === "software" && techStack.some((tech) => /tauri/i.test(tech)))).toBe(true);
  });
});

describe("widen", () => {
  it("lets go of a kind with nothing of what is searched for, when another kind has it", () => {
    expect(widen({ kind: "software", query: "pingo japones" }, "pt")).toEqual({ kind: "all", query: "pingo japones" });
  });

  it("searches among all of them, and not only the ones on show", () => {
    expect(widen({ kind: "show", query: "arca" }, "pt")).toEqual({ kind: "all", query: "arca" });
    expect(widen(NO_FILTER, "pt")).toEqual(NO_FILTER);
  });

  it("keeps the kind when it has something, or when nothing has", () => {
    for (const query of ["tauri", "nada tem este nome", ""]) {
      expect(widen({ kind: "software", query }, "pt")).toEqual({ kind: "software", query });
    }
  });
});

describe("neighbors", () => {
  it("are the ones beside it, and none past the ends", () => {
    expect(neighbors(SHELF[1].id, SHELF)).toEqual({ previous: SHELF[0], next: SHELF[2] });
    expect(neighbors(SHELF[0].id, SHELF).previous).toBeNull();
    expect(neighbors(SHELF.at(-1)!.id, SHELF).next).toBeNull();
  });

  it("skip what the filter leaves out, also from a project it left out", () => {
    const software = find({ kind: "software", query: "" }, "pt");
    expect(neighbors(software[0].id, software).next).toBe(software[1]);

    const outside = SHELF.findIndex(({ category }, i) => category !== "software" && i > SHELF.indexOf(software[0]));
    const { previous, next } = neighbors(SHELF[outside].id, software);
    expect(previous!.category).toBe("software");
    expect(SHELF.indexOf(previous!)).toBeLessThan(outside);
    expect(next ? SHELF.indexOf(next) : Infinity).toBeGreaterThan(outside);
  });
});

describe("the filter in the address", () => {
  it.each([
    [NO_FILTER, ""],
    [{ kind: "software", query: "" }, "?type=software"],
    [{ kind: "all", query: " c# & go " }, "?type=all&q=c%23+%26+go"],
  ] as const)("%o is %s, and back", (filter, search) => {
    expect(filterToSearch(filter)).toBe(search);
    expect(filterFromSearch(search)).toEqual({ ...filter, query: filter.query.trim() });
  });

  it("searches among all of them when the address only has words", () => {
    expect(filterFromSearch("?q=arca")).toEqual({ kind: "all", query: "arca" });
  });

  it("ignores a kind that does not exist", () => {
    expect(filterFromSearch("?type=nada")).toEqual(NO_FILTER);
  });
});
