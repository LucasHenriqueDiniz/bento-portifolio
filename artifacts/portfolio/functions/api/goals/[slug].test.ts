import { describe, expect, it, vi } from "vitest";
import { makeD1 } from "../../lib/d1Stub";
import { onRequestGet } from "./[slug]";

const ask = (slug: string, env: Record<string, unknown> = { PORTFOLIO_DB: makeD1() }) => onRequestGet({ env, params: { slug } } as any);

describe("/api/goals/<slug>", () => {
  it("says until when the gifts last, to a page of any site", async () => {
    const res = await ask("heartopia");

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

  it("gives heartopia 15 days for what it got before the counter", async () => {
    const { until } = (await (await ask("heartopia")).json()) as { until: string };
    expect((Date.parse(until) - Date.now()) / 86_400_000).toBeCloseTo(15, 2);
  });

  it("starts the one of jikan from nothing, at a month for US$ 5", async () => {
    await expect((await ask("jikan")).json()).resolves.toMatchObject({ goal: 5, days: 30, active: false, until: null });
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
