import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./[[path]]";
import { makeEdgeCache } from "../lib/edgeCacheStub";

const ask = (host: string, path: string, env: Record<string, string> = {}) =>
  onRequest({
    request: new Request(`https://${host}/api/portfolio/${path}`),
    env,
    waitUntil: () => {},
  } as unknown as Parameters<typeof onRequest>[0]);

const PREVIEW = "some-branch.lucashdo-portfolio.pages.dev";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a preview without the site's secrets", () => {
  it.each(["steam", "workout", "wow", "stats"])("answers %s with what the site answers", async (path) => {
    const fetched = vi.fn(async () => Response.json({ from: "the site" }));
    vi.stubGlobal("fetch", fetched);
    vi.stubGlobal("caches", { default: makeEdgeCache() });

    const answer = await ask(PREVIEW, path);

    expect(await answer.json()).toEqual({ from: "the site" });
    expect(fetched.mock.calls.map(([url]: unknown[]) => url)).toEqual([`https://lucashdo.com/api/portfolio/${path}`]);
  });

  it("says so when the site does not answer", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));

    expect((await ask(PREVIEW, "wow")).status).toBe(502);
  });

  it.each(["lucashdo.com", "lucashdo-portfolio.pages.dev", "x.lucashdo-portfolio.pages.dev.evil.test"])(
    "never asks the site from %s",
    async (host) => {
      const fetched = vi.fn(async () => Response.json({}));
      vi.stubGlobal("fetch", fetched);
      vi.stubGlobal("caches", { default: makeEdgeCache() });

      await ask(host, "steam");

      expect(fetched).not.toHaveBeenCalled();
    }
  );
});
