/** Months are kept as "YYYY-MM", and a span that is still going on has no end. */
export interface Span {
  start: string;
  end: string | null;
}

const partsOf = (month: string) => {
  const [year, number] = month.split("-").map(Number);
  return { year, month: number || 1 };
};

/** Whole months from `start` to `end`, counting both ends, as the résumé convention does. */
export function monthsBetween(start: string, end: string | null, now = new Date()) {
  const from = partsOf(start);
  const to = end ? partsOf(end) : { year: now.getFullYear(), month: now.getMonth() + 1 };
  return Math.max(1, (to.year - from.year) * 12 + (to.month - from.month) + 1);
}

// The room of a year in which nothing started, went on or ended, against 1 for each thing that did.
const QUIET_YEAR = 0.4;

/**
 * An axis from the first of the spans to now, in shares of its width. A year is as wide as it was busy:
 * on an even axis the quiet ones take half of the picture, and the last ones, where most of it happened,
 * are too narrow to tell apart.
 */
export function axisOf(spans: Span[], now = new Date()) {
  const first = Math.min(...spans.map(({ start }) => partsOf(start).year));
  const last = now.getFullYear();
  const weightOf = (year: number) =>
    QUIET_YEAR + spans.filter(({ start, end }) => partsOf(start).year <= year && (end ? partsOf(end).year : last) >= year).length;

  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const passed = (now.getMonth() + 0.5) / 12;
  const total = years.reduce((sum, year) => sum + weightOf(year) * (year === last ? passed : 1), 0);
  const startOf = (year: number) => years.filter((other) => other < year).reduce((sum, other) => sum + weightOf(other), 0) / total;
  // The middle of the month at both ends: what starts in the month something else ends comes right after it.
  const at = (month: string) => {
    const { year, month: number } = partsOf(month);
    return Math.min(1, startOf(year) + (weightOf(year) * (number - 0.5)) / 12 / total);
  };

  return {
    years: years.map((year) => ({ year, from: startOf(year), width: Math.min(1, startOf(year + 1)) - startOf(year) })),
    at,
    of: ({ start, end }: Span) => ({ from: at(start), to: end ? at(end) : 1 }),
  };
}

/** Where the name of a bar goes: after its start or before its end, with all the way to the bar beside it. */
export interface Room {
  from: number;
  to: number;
  side: "start" | "end";
}

/**
 * The room for the name of each bar of a row, a name being often longer than its bar. It goes after the start,
 * unless what it needs (a share of the axis, as everything here) is only there before the end.
 */
export function roomsOf(bars: Array<{ from: number; to: number; needs: number }>): Room[] {
  const rooms: Room[] = [];
  bars.forEach(({ from, to, needs }, i) => {
    const before = bars[i - 1]?.to ?? 0;
    const after = bars[i + 1]?.from ?? 1;
    if (after - from >= Math.min(needs, to - before)) return rooms.push({ from, to: after, side: "start" });
    const start = Math.max(before, Math.min(from, to - needs));
    // The bar before it gives back the room it had for its own name.
    if (rooms[i - 1]) rooms[i - 1].to = Math.min(rooms[i - 1].to, start);
    return rooms.push({ from: start, to, side: "end" });
  });
  return rooms;
}

/** The spans in as few rows as they fit in without covering one another, each row in order. */
export function lanesOf<T extends Span>(spans: T[]): T[][] {
  const lanes: T[][] = [];
  for (const span of [...spans].sort((a, b) => a.start.localeCompare(b.start))) {
    const free = lanes.find((lane) => {
      const { end } = lane[lane.length - 1];
      return end !== null && end <= span.start;
    });
    if (free) free.push(span);
    else lanes.push([span]);
  }
  return lanes;
}
