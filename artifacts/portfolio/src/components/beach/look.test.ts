import { describe, expect, it } from "vitest";
import { projects } from "@/constants";
import { lookOf } from "./look";
import { SHELF } from "./shelf";

const placeOf = (project: (typeof projects)[number]) => {
  const { hour, rain, place } = lookOf(project);
  return [hour, rain && "rain", place].filter(Boolean).join(" ") || "open sea";
};

describe("lookOf", () => {
  it("does not have two projects side by side in the same place", () => {
    const places = SHELF.map(placeOf);
    expect(SHELF.filter((_, i) => i > 0 && places[i] === places[i - 1]).map(({ id }) => id)).toEqual([]);
  });

  it("gives a low sun its color", () => {
    const low = projects.map(lookOf).filter(({ hour }) => hour === "dawn" || hour === "sunset");
    expect(low.length).toBeGreaterThan(0);
    expect(low.every(({ sun }) => sun)).toBe(true);
  });

  it("gives a project without a look of its own the same one every time", () => {
    expect(lookOf({ id: "a-new-one" })).toEqual(lookOf({ id: "a-new-one" }));
    expect(lookOf({ id: "a-new-one" }).sky).toMatch(/^#/);
  });
});
