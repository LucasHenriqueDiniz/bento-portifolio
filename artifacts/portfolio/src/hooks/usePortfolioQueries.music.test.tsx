import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { queryClient } from "@/lib/queryClient";
import { useGetNowPlaying, useGetTopArtists, useGetTopTracks } from "./usePortfolioQueries";

const DAY = 24 * 60 * 60 * 1000;

const answer = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const played = (isPlaying: boolean, timestamp: number | null) => ({ track: "Tourniquet", artist: "Evanescence", isPlaying, timestamp });

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  queryClient.clear();
  vi.useFakeTimers({ now: new Date("2026-12-22T12:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each([
  ["playing now", true, () => null, true],
  ["played yesterday", false, () => Date.now() - DAY, true],
  ["played three weeks ago", false, () => Date.now() - 22 * DAY, false],
  ["played nobody knows when", false, () => null, false],
])("a track %s is current: %#", async (_, isPlaying, timestamp, current) => {
  vi.stubGlobal("fetch", vi.fn(async () => answer(played(isPlaying, timestamp()))));
  const { result } = renderHook(() => useGetNowPlaying(), { wrapper });

  await pass(0);

  expect(result.current.isSuccess).toBe(true);
  expect(result.current.data?.track).toBe(current ? "Tourniquet" : undefined);
});

it.each([
  ["now-playing", useGetNowPlaying],
  ["top-artists", useGetTopArtists],
  ["top-tracks", useGetTopTracks],
])("asks for %s only once when it fails, also on the way back to the page", async (_, useMusic) => {
  const api = vi.fn(async () => answer({ error: "upstream" }, 502));
  vi.stubGlobal("fetch", api);

  const first = renderHook(() => useMusic(), { wrapper });
  await pass(60_000);
  first.unmount();
  const second = renderHook(() => useMusic(), { wrapper });
  await pass(60_000);

  expect(second.result.current.isError).toBe(true);
  expect(second.result.current.data).toBeUndefined();
  expect(api).toHaveBeenCalledOnce();
});
