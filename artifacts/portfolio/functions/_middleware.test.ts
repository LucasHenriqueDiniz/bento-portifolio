import { describe, expect, it, vi } from "vitest";
import { onRequest } from "./_middleware";
import { findPage } from "./lib/pages";

// How pages are answered is in _middleware.pages.test.tsx, which runs them on Cloudflare's runtime.
vi.mock("./lib/pages", { spy: true });

const spaShell = () =>
  new Response("<!DOCTYPE html><html></html>", {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=31536000, immutable",
    },
  });

const chunk = () =>
  new Response("export {}", {
    headers: {
      "content-type": "application/javascript",
      "cache-control": "public, max-age=31536000, immutable",
    },
  });

function makeContext(path: string, next: () => Response, accept = "*/*") {
  return {
    request: new Request(`https://lucashdo.com${path}`, { headers: { accept } }),
    next: async () => next(),
  } as unknown as Parameters<typeof onRequest>[0];
}

describe("_middleware", () => {
  it("passes a hashed asset that exists through untouched", async () => {
    const res = await onRequest(makeContext("/assets/index-BQVF4rHE.js", chunk));

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    await expect(res.text()).resolves.toBe("export {}");
  });

  it("answers an asset that is not there with an uncached 404 instead of the SPA shell", async () => {
    const res = await onRequest(makeContext("/assets/project-detail-OLDHASH.js", spaShell));

    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("content-type")).toContain("text/plain");
  });

  it.each([
    ["/projects/tubetrace", "/projects/small-web-apps"],
    ["/projects/tubetrace/", "/projects/small-web-apps"],
    ["/projects/sounddeck", "/projects/chimer"],
    ["/ogImage.png", "/share/crab-beach-en.png"],
    ["/share/beach-pt.png", "/share/crab-beach-pt.png"],
    ["/projects/previews/chimer.jpg", "/projects/previews/chimer-0.7.1.jpg"],
    ["/projects/sounddeck?lang=en", "/projects/chimer?lang=en"],
  ])("sends %s on to %s, where it is now", async (address, to) => {
    const res = await onRequest(makeContext(address, spaShell, "text/html"));

    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(`https://lucashdo.com${to}`);
  });

  it.each([
    ["/doar", "/donate"],
    ["/doar/jikan", "/donate/jikan"],
    ["/Doar/pingo/", "/donate/pingo/"],
    ["/doar?project=DropCut", "/donate?project=DropCut"],
  ])("sends %s on to %s", async (address, to) => {
    const res = await onRequest(makeContext(address, spaShell, "text/html"));

    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(`https://lucashdo.com${to}`);
  });

  it.each([
    ["/en", "/?lang=en"],
    ["/EN/", "/?lang=en"],
    ["/pt", "/?lang=pt"],
    ["/en/projects/dropcut", "/projects/dropcut?lang=en"],
    ["/en/projects?q=anime", "/projects?q=anime&lang=en"],
    ["/en//example.com", "/example.com?lang=en"],
  ])("opens %s at %s, in that language", async (address, to) => {
    const res = await onRequest(makeContext(address, spaShell, "text/html"));

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(`https://lucashdo.com${to}`);
  });

  it("does not take a name that only begins like a language for one", async () => {
    expect((await onRequest(makeContext("/entrada", chunk))).status).toBe(200);
  });

  it("sends a page as it was when what goes in its head cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(findPage).mockImplementationOnce(() => {
      throw new Error("no such project data");
    });

    const res = await onRequest(makeContext("/projects/heartopia-guide", spaShell, "text/html"));

    expect(res.status).toBe(200);
    await expect(res.text()).resolves.toBe("<!DOCTYPE html><html></html>");
  });

  it.each(["/", "/projects", "/projects/", "/projects/heartopia-guide/"])("answers %s in Markdown when asked for it", async (address) => {
    const res = await onRequest(makeContext(address, spaShell, "text/markdown"));

    expect(res.headers.get("content-type")).toContain("text/markdown");
  });
});
