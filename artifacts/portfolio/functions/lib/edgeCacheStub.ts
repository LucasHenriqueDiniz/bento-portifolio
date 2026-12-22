/** Test stand-in for `caches.default`: like the real one, it drops a response when its max-age runs out. */
export function makeEdgeCache() {
  const entries = new Map<string, { body: string; headers: Array<[string, string]>; expiresAt: number }>();
  return {
    entries,
    match: async (key: Request) => {
      const entry = entries.get(key.url);
      return entry && entry.expiresAt > Date.now() ? new Response(entry.body, { headers: entry.headers }) : undefined;
    },
    put: async (key: Request, response: Response) => {
      const cacheControl = response.headers.get("cache-control") ?? "";
      const maxAgeSec = Number(/s-maxage=(\d+)/.exec(cacheControl)?.[1] ?? /max-age=(\d+)/.exec(cacheControl)?.[1] ?? 0);
      entries.set(key.url, {
        body: await response.text(),
        headers: [...response.headers],
        expiresAt: Date.now() + maxAgeSec * 1000,
      });
    },
    delete: async (key: Request) => entries.delete(key.url),
  };
}
