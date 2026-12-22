import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeEdgeCache } from "../lib/edgeCacheStub";
import { onRequest } from "./[[path]]";

function makeKvStub(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    store,
  };
}

function makeContext(url: string, env: Record<string, unknown>, method = "GET") {
  return {
    request: new Request(url, { method }),
    env,
  } as any;
}

describe("portfolio/visitors", () => {
  it("returns count 0 when nothing has been recorded yet", async () => {
    const env = { PORTFOLIO_CACHE: makeKvStub() };
    const res = await onRequest(makeContext("https://x.test/api/portfolio/visitors", env));

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ count: 0 });
  });

  it("returns the current count from KV", async () => {
    const env = { PORTFOLIO_CACHE: makeKvStub({ "visitor-count": "42" }) };
    const res = await onRequest(makeContext("https://x.test/api/portfolio/visitors", env));

    await expect(res.json()).resolves.toEqual({ count: 42 });
  });

  it("increments the count on POST and persists it", async () => {
    const kv = makeKvStub({ "visitor-count": "5" });
    const env = { PORTFOLIO_CACHE: kv };
    const res = await onRequest(
      makeContext("https://x.test/api/portfolio/visitors/increment", env, "POST")
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ count: 6 });
    expect(kv.store.get("visitor-count")).toBe("6");
  });

  it("returns a 502 when the KV increment fails", async () => {
    const env = {
      PORTFOLIO_CACHE: {
        get: async () => {
          throw new Error("kv unavailable");
        },
        put: async () => {},
      },
    };
    const res = await onRequest(
      makeContext("https://x.test/api/portfolio/visitors/increment", env, "POST")
    );

    expect(res.status).toBe(502);
  });

  it("rejects unsupported methods on the increment route", async () => {
    const env = { PORTFOLIO_CACHE: makeKvStub() };
    const res = await onRequest(
      makeContext("https://x.test/api/portfolio/visitors/increment", env, "GET")
    );

    expect(res.status).toBe(404);
  });
});

// A counters table with the two statements the route runs. `first` awaits before it
// touches the value, so a read-then-write implementation would lose concurrent visits.
function makeDbStub(initial?: number) {
  const state = { value: initial as number | undefined };
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  return {
    state,
    prepare: (sql: string) => ({
      bind: (...args: unknown[]) => ({
        first: async () => {
          await tick();
          if (sql.startsWith("UPDATE")) {
            if (state.value === undefined) return null;
            state.value += 1;
            return { value: state.value };
          }
          return state.value === undefined ? null : { value: state.value };
        },
        run: async () => {
          await tick();
          if (sql.startsWith("INSERT OR IGNORE") && state.value === undefined) state.value = args[1] as number;
        },
      }),
    }),
  };
}

const increment = (env: Record<string, unknown>) =>
  onRequest(makeContext("https://x.test/api/portfolio/visitors/increment", env, "POST"));

describe("portfolio/visitors on D1", () => {
  it("counts every one of fifty visits that arrive at once", async () => {
    const db = makeDbStub(100);
    const env = { PORTFOLIO_DB: db, PORTFOLIO_CACHE: makeKvStub() };

    const counts = await Promise.all(
      Array.from({ length: 50 }, async () => ((await (await increment(env)).json()) as { count: number }).count)
    );

    expect(db.state.value).toBe(150);
    expect(new Set(counts).size).toBe(50);
  });

  it("carries the KV total over on the first visit, then stops reading KV", async () => {
    const db = makeDbStub();
    const kv = makeKvStub({ "visitor-count": "860" });
    const env = { PORTFOLIO_DB: db, PORTFOLIO_CACHE: kv };

    await expect((await increment(env)).json()).resolves.toEqual({ count: 861 });
    kv.store.set("visitor-count", "5");
    await expect((await increment(env)).json()).resolves.toEqual({ count: 862 });
    expect(kv.store.get("visitor-count")).toBe("5");
  });

  it("reads the total from D1, or from KV before the first visit is counted", async () => {
    const read = async (env: Record<string, unknown>) =>
      (await onRequest(makeContext("https://x.test/api/portfolio/visitors", env))).json();

    await expect(read({ PORTFOLIO_DB: makeDbStub(900), PORTFOLIO_CACHE: makeKvStub({ "visitor-count": "860" }) })).resolves.toEqual({ count: 900 });
    await expect(read({ PORTFOLIO_DB: makeDbStub(), PORTFOLIO_CACHE: makeKvStub({ "visitor-count": "860" }) })).resolves.toEqual({ count: 860 });
  });
});

describe("portfolio/visitors/increment per visitor", () => {
  let edge: ReturnType<typeof makeEdgeCache>;

  const post = async (db: ReturnType<typeof makeDbStub>, headers: Record<string, string>, site = "https://x.test") => {
    const res = await onRequest({
      request: new Request(`${site}/api/portfolio/visitors/increment`, { method: "POST", headers }),
      env: { PORTFOLIO_DB: db, PORTFOLIO_CACHE: makeKvStub() },
    } as any);
    return { status: res.status, count: res.ok ? ((await res.json()) as { count: number }).count : null };
  };
  const from = (address: string) => ({ "CF-Connecting-IP": address });

  beforeEach(() => {
    edge = makeEdgeCache();
    (globalThis as unknown as { caches: unknown }).caches = { default: edge };
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(globalThis, "caches");
  });

  it.each(["https://other.test", "null"])("refuses a visit sent with the Origin %s", async (origin) => {
    const db = makeDbStub(100);

    expect((await post(db, { Origin: origin })).status).toBe(403);
    expect(db.state.value).toBe(100);
  });

  it.each(["https://lucashdo.com", "https://preview.example.pages.dev", "http://localhost:8788"])(
    "counts a visit sent by the site itself on %s",
    async (site) => {
      await expect(post(makeDbStub(100), { Origin: site }, site)).resolves.toEqual({ status: 200, count: 101 });
    }
  );

  it("counts an address once a day and answers its other requests with the current total", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T23:50:00Z") });
    const db = makeDbStub(100);

    await expect(post(db, from("203.0.113.7"))).resolves.toEqual({ status: 200, count: 101 });
    await expect(post(db, from("203.0.113.8"))).resolves.toEqual({ status: 200, count: 102 });
    await expect(post(db, from("203.0.113.7"))).resolves.toEqual({ status: 200, count: 102 });
    expect(db.state.value).toBe(102);

    vi.setSystemTime(new Date("2026-12-23T00:10:00Z"));
    await expect(post(db, from("203.0.113.7"))).resolves.toEqual({ status: 200, count: 103 });
  });

  it("takes the addresses of one IPv6 /64 for one visitor", async () => {
    const db = makeDbStub(100);

    await post(db, from("2001:db8:0:1:aaaa:bbbb:cccc:dddd"));
    await post(db, from("2001:db8:0:1::5"));
    expect(db.state.value).toBe(101);

    await post(db, from("2001:db8:0:2::5"));
    await post(db, from("2001:db8::5"));
    expect(db.state.value).toBe(103);
  });

  it("keeps no address in the cache", async () => {
    await post(makeDbStub(100), from("203.0.113.7"));

    expect(edge.entries.size).toBe(1);
    expect(JSON.stringify([...edge.entries])).not.toContain("203.0.113.7");
  });

  it("lets a visit that failed to count try again", async () => {
    const db = makeDbStub(100);
    const { prepare } = db;
    db.prepare = () => {
      throw new Error("D1 unavailable");
    };
    expect((await post(db, from("203.0.113.7"))).status).toBe(502);

    db.prepare = prepare;
    await expect(post(db, from("203.0.113.7"))).resolves.toEqual({ status: 200, count: 101 });
  });
});
