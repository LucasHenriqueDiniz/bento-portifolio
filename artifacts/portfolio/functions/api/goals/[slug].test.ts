import { describe, expect, it, vi } from "vitest";
import { makeD1 } from "../../lib/d1Stub";
import { onRequestGet } from "./[slug]";

const ask = (slug: string, env: Record<string, unknown> = { PORTFOLIO_DB: makeD1() }) => onRequestGet({ env, params: { slug } } as any);

describe("/api/goals/<slug>", () => {
  it("says until when the gifts last, to a page of any site", async () => {
    const db = makeD1();
    db.sqlite.exec("INSERT INTO tips (id, cause, cents, days) VALUES ('a gift', 'heartopia', 1000, 30)");
    const res = await ask("heartopia", { PORTFOLIO_DB: db });

    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("cache-control")).toBe("public, max-age=60");
    await expect(res.json()).resolves.toEqual({
      slug: "heartopia",
      currency: "USD",
      goal: 10,
      days: 30,
      active: true,
      until: expect.stringMatching(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/),
      month: expect.stringMatching(/^\d{4}-\d\d$/),
      raised: 10,
    });
  });

  it.each(["heartopia", "jikan"])("starts the one of %s from nothing, at 30 days for US$ 10", async (slug) => {
    await expect((await ask(slug)).json()).resolves.toMatchObject({ goal: 10, days: 30, active: false, until: null, raised: 0 });
  });

  it("keeps the days of a gift made at another price", async () => {
    const db = makeD1();
    const given = new Date().toISOString();
    db.sqlite.exec(`INSERT INTO tips (id, cause, cents, days, counted_at) VALUES ('when US$ 5 were 35 days', 'heartopia', 500, 35, '${given}')`);
    const { until } = (await (await ask("heartopia", { PORTFOLIO_DB: db })).json()) as { until: string };
    expect(Date.parse(until) - Date.parse(given)).toBe(35 * 24 * 3600 * 1000);
  });

  it.each(["pingo", "nothing"])("has none for %s", async (slug) => {
    expect((await ask(slug)).status).toBe(404);
  });

  it("does not make up a date when the database is out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await ask("heartopia", {});

    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "the count is not available" });
  });
});
