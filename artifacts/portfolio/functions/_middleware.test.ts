import { describe, expect, it } from "vitest";
import { onRequest } from "./_middleware";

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

  it("still serves the SPA shell for page routes", async () => {
    const res = await onRequest(makeContext("/projects/nao-existe", spaShell, "text/html"));

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
  });

  it("still answers Markdown when asked for it", async () => {
    const res = await onRequest(makeContext("/", spaShell, "text/markdown"));

    expect(res.headers.get("content-type")).toContain("text/markdown");
  });
});
