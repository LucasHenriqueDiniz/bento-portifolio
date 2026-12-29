export interface Tip {
  cents: number;
  days: number;
  counted_at: string;
}

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * Until when the gifts last, as on a parking meter: the days of each one begin on its date, or after the ones still
 * running. `tips` come oldest first. Null when the time is over, or never began.
 */
export function paidUntil(tips: Pick<Tip, "days" | "counted_at">[], now = Date.now()): string | null {
  const until = tips.reduce((end, { days, counted_at }) => Math.max(end, Date.parse(counted_at)) + days * DAY_MS, 0);
  return until > now ? new Date(until).toISOString() : null;
}

/** The month of a moment in Brasília, three hours behind UTC all year, as "2027-01". */
const monthOf = (time: number) => new Date(time - 3 * HOUR_MS).toISOString().slice(0, 7);

/**
 * The goal of the month: which one is running, and the dollars given in it. Each month starts from zero. That does not
 * touch `paidUntil`, so the days a gift bought go on into the next one.
 */
export function givenThisMonth(tips: Pick<Tip, "cents" | "counted_at">[], now = Date.now()): { month: string; raised: number } {
  const month = monthOf(now);
  const cents = tips.reduce((sum, tip) => (monthOf(Date.parse(tip.counted_at)) === month ? sum + tip.cents : sum), 0);
  return { month, raised: cents / 100 };
}
