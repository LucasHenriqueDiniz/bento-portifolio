import { homeMarkdown, projectsListMarkdown, projectDetailMarkdown, resumeMarkdown, contactMarkdown } from "./lib/markdown";

const markdownResponse = (body: string) =>
  new Response(body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });

// public/_headers caches /assets/* for a year as immutable. A name that is not there, such as a
// lazy chunk from an older deploy asked for by a tab left open, gets the SPA's index.html instead,
// and that HTML would then be cached for a year under the chunk's name. Answer those with a 404
// that nobody caches. _headers does not apply to a Function's own response, so it sets no-store.
const missingAssetResponse = () =>
  new Response("Not found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export const onRequest: PagesFunction = async (context) => {
  const { request } = context;
  const { pathname } = new URL(request.url);

  if (pathname.startsWith("/assets/")) {
    const response = await context.next();
    const isSpaFallback = (response.headers.get("content-type") ?? "").includes("text/html");
    return isSpaFallback ? missingAssetResponse() : response;
  }

  const accept = request.headers.get("accept") ?? "";
  const wantsMarkdown = accept.includes("text/markdown") && !accept.includes("text/html");

  if (!wantsMarkdown) return context.next();

  if (pathname === "/") return markdownResponse(homeMarkdown());
  if (pathname === "/projects") return markdownResponse(projectsListMarkdown());
  if (pathname === "/resume") return markdownResponse(resumeMarkdown());
  if (pathname === "/contact") return markdownResponse(contactMarkdown());

  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/);
  if (projectMatch) {
    const markdown = projectDetailMarkdown(projectMatch[1]);
    if (markdown) return markdownResponse(markdown);
  }

  return context.next();
};
