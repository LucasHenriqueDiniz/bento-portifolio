import { describe, expect, it } from "vitest";
import { paidUntil } from "./goals";

const tip = (days: number, day: string) => ({ days, counted_at: `${day}T00:00:00.000Z` });
const at = (day: string) => Date.parse(`${day}T12:00:00.000Z`);

describe("paidUntil", () => {
  it("is nothing before the first gift", () => {
    expect(paidUntil([], at("2027-01-01"))).toBeNull();
  });

  it("counts from the day of the gift", () => {
    expect(paidUntil([tip(7, "2027-01-01")], at("2027-01-02"))).toBe("2027-01-08T00:00:00.000Z");
  });

  it("puts the days of a gift after the ones still running", () => {
    expect(paidUntil([tip(7, "2027-01-01"), tip(7, "2027-01-02")], at("2027-01-10"))).toBe("2027-01-15T00:00:00.000Z");
  });

  it("does not make up for the days without a gift", () => {
    expect(paidUntil([tip(7, "2027-01-01"), tip(7, "2027-06-01")], at("2027-06-02"))).toBe("2027-06-08T00:00:00.000Z");
  });

  it("keeps the part of a day that the cents buy", () => {
    expect(paidUntil([tip(3.5, "2027-01-01")], at("2027-01-02"))).toBe("2027-01-04T12:00:00.000Z");
  });

  it("is over when the days are", () => {
    expect(paidUntil([tip(7, "2027-01-01")], Date.parse("2027-01-08T00:00:00.000Z"))).toBeNull();
  });
});
