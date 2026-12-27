import type { Cause } from "../../src/constants/causes";

export interface Tip {
  cents: number;
  counted_at: string;
}

const DAY_MS = 24 * 3600 * 1000;

/**
 * Where a goal stands. Each time the money reaches it, the days it buys begin, or follow the ones still running,
 * and what went past it counts for the next time. `tips` come oldest first.
 */
export function countGoal(tips: Tip[], { usd, days }: NonNullable<Cause["goal"]>, now = Date.now()) {
  const goal = usd * 100;
  let given = 0;
  let until = 0;
  for (const { cents, counted_at } of tips) {
    const times = Math.floor((given + cents) / goal) - Math.floor(given / goal);
    given += cents;
    if (times > 0) until = Math.max(until, Date.parse(counted_at)) + times * days * DAY_MS;
  }
  const active = until > now;
  return {
    currency: "USD",
    goal: usd,
    raised: (given % goal) / 100,
    days,
    active,
    until: active ? new Date(until).toISOString() : null,
  };
}
