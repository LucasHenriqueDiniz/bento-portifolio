import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./[[path]]";

interface StatsBody {
  githubRepos: number;
  githubContributions: number;
  longestStreak: number;
  topLanguages: Array<{ name: string; percentage: number }>;
}

function makeKv(seed: Record<string, string> = {}) {
  const store = new Map(Object.entries(seed));
  return {
    store,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const repos = [
  { fork: false, language: "TypeScript" },
  { fork: false, language: "TypeScript" },
  { fork: false, language: "TypeScript" },
  { fork: false, language: "Go" },
  { fork: true, language: "C" },
];

const day = (date: string, contributionCount: number) => ({ date, contributionCount });
const contributions = {
  data: {
    user: {
      contributionsCollection: {
        totalCommitContributions: 5,
        restrictedContributionsCount: 2,
        contributionCalendar: {
          totalContributions: 9,
          weeks: [{ contributionDays: [day("2026-11-01", 3), day("2026-11-02", 4), day("2026-11-03", 0), day("2026-11-04", 2)] }],
        },
      },
    },
  },
};

function stubGithub({
  user = () => jsonResponse({ public_repos: 82 }),
  graphql = () => jsonResponse(contributions),
}: { user?: () => Response; graphql?: () => Response } = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.endsWith("/graphql")) return graphql();
      return url.includes("/repos?") ? jsonResponse(repos) : user();
    })
  );
}

const request = (kv: ReturnType<typeof makeKv>) =>
  onRequest({
    request: new Request("https://x.test/api/portfolio/stats"),
    env: { GITHUB_USERNAME: "lucas", GITHUB_PAT: "pat", PORTFOLIO_CACHE: kv },
    waitUntil: () => {},
  } as unknown as Parameters<typeof onRequest>[0]);

const LAST_STATS = JSON.stringify({ githubRepos: 80, githubContributions: 5000 });

beforeEach(() => {
  (globalThis as unknown as { caches: unknown }).caches = { default: { match: async () => undefined, put: async () => {} } };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "caches");
});

describe("portfolio/stats", () => {
  it("counts repositories, contributions, streaks and the languages of its own repositories", async () => {
    stubGithub();

    const stats = (await (await request(makeKv())).json()) as StatsBody;

    expect(stats).toMatchObject({ githubRepos: 82, githubContributions: 9, totalCommitsThisYear: 7, currentStreak: 1, longestStreak: 2 });
    expect(stats.topLanguages.map(({ name, percentage }) => [name, percentage])).toEqual([["TypeScript", 75], ["Go", 25]]);
  });

  it.each([
    ["the profile request fails", { user: () => jsonResponse({ message: "API rate limit exceeded" }, 403) }],
    ["the contributions request fails", { graphql: () => jsonResponse({ message: "Bad credentials" }, 401) }],
    ["the contributions answer only carries errors", { graphql: () => jsonResponse({ errors: [{ type: "RATE_LIMITED" }] }) }],
  ])("shows the last stats when %s", async (_case, failure) => {
    stubGithub(failure);
    const kv = makeKv({ "github:last-stats": LAST_STATS });

    expect(await (await request(kv)).json()).toEqual(JSON.parse(LAST_STATS));
    expect(kv.store.get("github:last-stats")).toBe(LAST_STATS);
  });

  it("waits for a GitHub that takes 20 seconds when there are no last stats", async () => {
    vi.useFakeTimers();
    // The real one runs on a clock that fake timers do not move.
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), ms);
      return controller.signal;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string, init: RequestInit = {}) => {
        const body = url.endsWith("/graphql") ? contributions : url.includes("/repos?") ? repos : { public_repos: 82 };
        return new Promise<Response>((resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new Error("aborted")));
          setTimeout(() => resolve(jsonResponse(body)), 10_000);
        });
      })
    );

    const pending = request(makeKv());
    await vi.advanceTimersByTimeAsync(20_000);

    expect(((await (await pending).json()) as StatsBody).githubRepos).toBe(82);
  });

  it("is an upstream error, kept out of the cache, when there are no last stats", async () => {
    stubGithub({ user: () => jsonResponse({ message: "API rate limit exceeded" }, 403) });
    const kv = makeKv();

    expect((await request(kv)).status).toBe(502);
    expect(kv.store.size).toBe(0);
  });
});
