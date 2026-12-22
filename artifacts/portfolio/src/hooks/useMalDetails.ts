import { useCallback, useEffect, useRef, useState } from "react";
import { getMalDetails, type MalDetail } from "@/lib/apiClient";

const without = (ids: number[], gone: number[]) => ids.filter((id) => !gone.includes(id));

/**
 * The details of the favorites, asked for after the card is up because they take longer.
 * Each title loads and fails on its own: the answer leaves out the ones the source did not give.
 */
export function useMalDetails(type: "anime" | "manga", favorites: { malId: number }[], delayMs: number) {
  const [details, setDetails] = useState<Record<number, MalDetail>>({});
  const [loading, setLoading] = useState<number[]>([]);
  const [failed, setFailed] = useState<number[]>([]);
  const askedRef = useRef(new Set<number>());

  const load = useCallback(
    async (ids: number[]) => {
      setLoading((prev) => [...prev, ...ids]);
      setFailed((prev) => without(prev, ids));
      const found = await getMalDetails(type, ids).catch((): Record<number, MalDetail> => ({}));
      setDetails((prev) => ({ ...prev, ...found }));
      setLoading((prev) => without(prev, ids));
      setFailed((prev) => [...prev, ...ids.filter((id) => !found[id])]);
    },
    [type]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const ids = favorites.map((favorite) => favorite.malId).filter((id) => !askedRef.current.has(id));
      if (ids.length === 0) return;
      ids.forEach((id) => askedRef.current.add(id));
      load(ids);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [favorites, delayMs, load]);

  // The first list can be the one kept from the last visit, with titles that are not favorites anymore.
  const isFavorite = (id: number) => favorites.some((favorite) => favorite.malId === id);
  return { details, loading, failed: failed.filter(isFavorite), load };
}
