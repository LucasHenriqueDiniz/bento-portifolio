export interface Tip {
  days: number;
  counted_at: string;
}

const DAY_MS = 24 * 3600 * 1000;

/**
 * Until when the gifts last, as on a parking meter: the days of each one begin on its date, or after the ones still
 * running. `tips` come oldest first. Null when the time is over, or never began.
 */
export function paidUntil(tips: Tip[], now = Date.now()): string | null {
  const until = tips.reduce((end, { days, counted_at }) => Math.max(end, Date.parse(counted_at)) + days * DAY_MS, 0);
  return until > now ? new Date(until).toISOString() : null;
}
