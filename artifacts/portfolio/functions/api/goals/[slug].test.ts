import { describe, expect, it, vi } from "vitest";
import { makeD1 } from "../../lib/d1Stub";
import { onRequestGet } from "./[slug]";

const ask = (slug: string, env: Record<string, unknown> = { PORTFOLIO_DB: makeD1() }) => onRequestGet({ env, params: { slug } } as any);

describe("/api/goals/<slug>", () => {
  it("says where the goal stands, to a page of any site", async () => {
    const res = await ask("heartopia");

    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("cache-control")).toBe("public, max-age=60");
    await expect(res.json()).resolves.toEqual({
      slug: "heartopia",
      currency: "USD",
      goal: 20,
      raised: 10,
      days: 30,
      active: false,
      until: null,
    });
  });

  it("starts the one of jikan from nothing, at three months for US$ 15", async () => {
    await expect((await ask("jikan")).json()).resolves.toMatchObject({ goal: 15, raised: 0, days: 90 });
  });

  it.each(["pingo", "nothing"])("has none for %s", async (slug) => {
    expect((await ask(slug)).status).toBe(404);
  });

  it("does not make up a number when the database is out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await ask("heartopia", {});

    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).not.toHaveProperty("raised");
  });
});
