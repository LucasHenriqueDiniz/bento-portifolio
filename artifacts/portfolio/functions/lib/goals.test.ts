import { describe, expect, it } from "vitest";
import { givenThisMonth, paidUntil } from "./goals";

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

describe("givenThisMonth", () => {
  const gift = (cents: number, counted_at: string) => ({ cents, counted_at });

  it("is zero before the first gift of the month", () => {
    expect(givenThisMonth([], at("2027-01-01"))).toEqual({ month: "2027-01", raised: 0 });
  });

  it("adds up the gifts of the month, to the cent", () => {
    const tips = [gift(100, "2027-01-03T10:00:00.000Z"), gift(250, "2027-01-20T10:00:00.000Z")];
    expect(givenThisMonth(tips, at("2027-01-31"))).toEqual({ month: "2027-01", raised: 3.5 });
  });

  it("goes past the goal", () => {
    expect(givenThisMonth([gift(2000, "2027-01-03T10:00:00.000Z")], at("2027-01-04")).raised).toBe(20);
  });

  it("starts from zero when the month turns, and in the same month of another year", () => {
    const tips = [gift(1000, "2027-01-31T10:00:00.000Z")];
    expect(givenThisMonth(tips, at("2027-02-01"))).toEqual({ month: "2027-02", raised: 0 });
    expect(givenThisMonth(tips, at("2028-01-31"))).toEqual({ month: "2028-01", raised: 0 });
  });

  it("turns the month at midnight in Brasília", () => {
    const [before, after] = ["2027-02-01T02:59:59.999Z", "2027-02-01T03:00:00.000Z"];
    const tips = [gift(100, before), gift(500, after)];
    expect(givenThisMonth(tips, Date.parse(before))).toEqual({ month: "2027-01", raised: 1 });
    expect(givenThisMonth(tips, Date.parse(after))).toEqual({ month: "2027-02", raised: 5 });
  });
});
