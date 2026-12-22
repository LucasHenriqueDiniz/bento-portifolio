import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { queryClient } from "@/lib/queryClient";
import { useGetSteamDataCached } from "./usePortfolioQueries";

const steam = (totalGames: number) => ({ username: "someone", totalGames, recentGames: [], currentGame: null });

const answer = (body: unknown, stale: boolean) =>
  new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json", ...(stale ? { "x-portfolio-stale": "1" } : {}) },
  });

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  localStorage.clear();
  queryClient.clear();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("replaces a stored copy with what the source answered, without a reload", async () => {
  const api = vi.fn().mockResolvedValueOnce(answer(steam(805), true)).mockResolvedValue(answer(steam(806), false));
  vi.stubGlobal("fetch", api);
  const { result } = renderHook(() => useGetSteamDataCached(), { wrapper });

  await pass(0);
  expect(result.current.data?.totalGames).toBe(805);

  await pass(5_100);
  expect(result.current.data?.totalGames).toBe(806);

  await pass(60_000);
  expect(api).toHaveBeenCalledTimes(2);
});

it("stops asking when the source stays down", async () => {
  const api = vi.fn(async () => answer(steam(805), true));
  vi.stubGlobal("fetch", api);
  const { result } = renderHook(() => useGetSteamDataCached(), { wrapper });

  await pass(120_000);

  expect(api).toHaveBeenCalledTimes(3);
  expect(result.current.data?.totalGames).toBe(805);
});

it("does not ask again for a fresh answer", async () => {
  const api = vi.fn(async () => answer(steam(806), false));
  vi.stubGlobal("fetch", api);
  renderHook(() => useGetSteamDataCached(), { wrapper });

  await pass(60_000);

  expect(api).toHaveBeenCalledOnce();
});
