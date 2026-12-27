import { describe, expect, it } from "vitest";
import { countGoal } from "./goals";

const GOAL = { usd: 20, days: 30 };
const tip = (dollars: number, day: string) => ({ cents: Math.round(dollars * 100), counted_at: `${day}T00:00:00.000Z` });
const at = (day: string) => Date.parse(`${day}T12:00:00.000Z`);

describe("countGoal", () => {
  it("starts empty", () => {
    expect(countGoal([], GOAL, at("2027-01-01"))).toEqual({ currency: "USD", goal: 20, raised: 0, days: 30, active: false, until: null });
  });

  it("adds up what was given while the goal is not reached", () => {
    expect(countGoal([tip(10, "2027-01-01"), tip(4.55, "2027-01-02")], GOAL, at("2027-01-03"))).toMatchObject({ raised: 14.55, active: false, until: null });
  });

  it("is reached by the exact amount, cents included", () => {
    const tips = [tip(19.99, "2027-01-01"), tip(0.01, "2027-01-05")];
    expect(countGoal(tips.slice(0, 1), GOAL, at("2027-01-06"))).toMatchObject({ raised: 19.99, active: false });
    expect(countGoal(tips, GOAL, at("2027-01-06"))).toMatchObject({ raised: 0, active: true, until: "2027-02-04T00:00:00.000Z" });
  });

  it("begins the days on the gift that reaches the goal, and keeps what went past it for the next time", () => {
    expect(countGoal([tip(10, "2027-01-01"), tip(15, "2027-01-10")], GOAL, at("2027-01-11"))).toMatchObject({
      raised: 5,
      active: true,
      until: "2027-02-09T00:00:00.000Z",
    });
  });

  it("puts the days of a second goal after the ones still running", () => {
    expect(countGoal([tip(20, "2027-01-01"), tip(20, "2027-01-20")], GOAL, at("2027-02-10"))).toMatchObject({
      active: true,
      until: "2027-03-02T00:00:00.000Z",
    });
  });

  it("begins again from the day of the gift when the last days are already over", () => {
    expect(countGoal([tip(20, "2027-01-01"), tip(20, "2027-06-01")], GOAL, at("2027-06-02")).until).toBe("2027-07-01T00:00:00.000Z");
  });

  it("gives the days as many times as one gift fills the goal", () => {
    expect(countGoal([tip(50, "2027-01-01")], GOAL, at("2027-01-02"))).toMatchObject({ raised: 10, until: "2027-03-02T00:00:00.000Z" });
  });

  it("is over when the days are", () => {
    expect(countGoal([tip(23, "2027-01-01")], GOAL, at("2027-01-31"))).toMatchObject({ raised: 3, active: false, until: null });
  });
});
