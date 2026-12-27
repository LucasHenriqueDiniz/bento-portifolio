import { describe, expect, it, vi } from "vitest";
import { makeD1 } from "../../lib/d1Stub";
import { onRequestGet } from "./[slug]";

const ask = (slug: string, env: Record<string, unknown> = { PORTFOLIO_DB: makeD1() }) => onRequestGet({ env, params: { slug } } as any);

describe("/api/goals/<slug>", () => {
  it("says until when the gifts last, to a page of any site", async () => {
    const db = makeD1();
    db.sqlite.exec("INSERT INTO tips (id, cause, cents, days) VALUES ('a gift', 'heartopia', 500, 35)");
    const res = await ask("heartopia", { PORTFOLIO_DB: db });

    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("cache-control")).toBe("public, max-age=60");
    await expect(res.json()).resolves.toEqual({
      slug: "heartopia",
      currency: "USD",
      goal: 5,
      days: 35,
      active: true,
      until: expect.stringMatching(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/),
    });
  });

  it.each([
    ["heartopia", 35],
    ["jikan", 30],
  ])("starts the one of %s from nothing, at %s days for US$ 5", async (slug, days) => {
    await expect((await ask(slug)).json()).resolves.toMatchObject({ goal: 5, days, active: false, until: null });
  });

  it.each(["pingo", "nothing"])("has none for %s", async (slug) => {
    expect((await ask(slug)).status).toBe(404);
  });

  it("does not make up a date when the database is out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await ask("heartopia", {});

    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).not.toHaveProperty("until");
  });
});
