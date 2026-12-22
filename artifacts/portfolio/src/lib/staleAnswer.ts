// The API answers at once with its last copy of a card's data and asks the source behind the
// response (`staleFirst` in functions/api). It marks that copy with this header.
const STALE_HEADER = "x-portfolio-stale";

// Waits before asking again for what the source answered. GitHub may take 20 seconds.
const LOOK_AGAIN_AFTER_MS = [5_000, 20_000];

const staleAnswers = new WeakSet<object>();

export function noteStaleAnswer(response: Response, data: unknown): void {
  if (response.headers.get(STALE_HEADER) && typeof data === "object" && data !== null) staleAnswers.add(data);
}

/** For react-query's `refetchInterval`: only while the card shows a marked copy, and only twice. */
export function lookAgainAfter(query: { state: { data: unknown; dataUpdateCount: number } }): number | false {
  const { data, dataUpdateCount } = query.state;
  if (typeof data !== "object" || data === null || !staleAnswers.has(data)) return false;
  return LOOK_AGAIN_AFTER_MS[dataUpdateCount - 1] ?? false;
}
