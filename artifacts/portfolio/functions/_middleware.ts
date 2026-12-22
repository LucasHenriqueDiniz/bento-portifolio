import { homeMarkdown, projectsListMarkdown, projectDetailMarkdown, resumeMarkdown, contactMarkdown } from "./lib/markdown";
import { findPage, notFoundPage, pagePath, visitorLang } from "./lib/pages";
import { pageHead, type PageHead } from "../src/lib/seo";

interface Env {
  ASSETS: Fetcher;
}

type PageContext = Parameters<PagesFunction<Env>>[0];

const markdownResponse = (body: string) =>
  new Response(body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=300",
      vary: "Accept",
    },
  });

// public/_headers caches /assets/* for a year as immutable. A name that is not there, such as a
// lazy chunk from an older deploy asked for by a tab left open, gets the SPA's index.html instead,
// and that HTML would then be cached for a year under the chunk's name. Answer those with a 404
// that nobody caches. _headers does not apply to a Function's own response, so it sets no-store.
const notFoundResponse = () =>
  new Response("Not found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });

// Files taken down, by name in lower case. After a deploy without a file, Pages still answers with its
// last copy for up to a week, so taking one down also means refusing its name.
const REMOVED_FILES = ["tokyo-sakura-gaoka.pdf"];

// Pages finds a file by more than one spelling of its address, so this looks for the name anywhere.
const isRemovedFile = (pathname: string) => {
  let address = pathname;
  try {
    address = decodeURIComponent(pathname);
  } catch {
    // Badly escaped: the name is looked for as it came.
  }
  return REMOVED_FILES.some((name) => address.toLowerCase().includes(name));
};

const isHtml = (response: Response) => (response.headers.get("content-type") ?? "").includes("text/html");

// The site answers any address with index.html, and public/ has HTML files of its own, such as
// /teste-de-qi/privacy. Only index.html has the tags for link previews. It asks for the file again
// because the answer to a HEAD request has no body to look at.
const isAppShell = async (assets: Fetcher, url: string): Promise<boolean> => {
  const html = await (await assets.fetch(url)).text();
  return html.includes("data-default-seo");
};

// The marks stay: src/lib/defaultSeoTags.ts removes the marked tags before React writes its own.
const writeHead = (response: Response, head: PageHead): Response => {
  const contents: Record<string, string | null> = {
    description: head.description,
    "og:title": head.title,
    "og:description": head.description,
    "og:image": head.image,
    "og:type": head.type,
    "og:url": head.url,
    "og:locale": head.locale,
    "twitter:title": head.title,
    "twitter:description": head.description,
    "twitter:image": head.image,
  };
  return new HTMLRewriter()
    .on("html", { element: (el) => void el.setAttribute("lang", head.lang) })
    .on("title[data-default-seo]", { element: (el) => void el.setInnerContent(head.title) })
    .on("meta[data-default-seo]", {
      element: (el) => {
        const content = contents[el.getAttribute("property") ?? el.getAttribute("name") ?? ""];
        if (content) el.setAttribute("content", content);
        else if (content === null) el.remove();
      },
    })
    // The address comes from the site's own list of pages, never from the request.
    .on("head", {
      element: (el) => {
        if (head.url) el.append(`<link rel="canonical" href="${head.url}" data-default-seo />`, { html: true });
      },
    })
    .transform(response);
};

// Every page is the same index.html, and React writes each page's title and tags once it runs.
// Robots that build link previews do not run it, so the server puts the page's own in the HTML,
// and answers 404 where React shows the not-found page. If that fails, the page goes out as it was.
const pageResponse = async ({ request, env, next }: PageContext): Promise<Response> => {
  const response = await next();
  if (response.status !== 200 || !isHtml(response)) return response;

  try {
    const lang = visitorLang(request.headers.get("accept-language"));
    const page = findPage(new URL(request.url).pathname, lang);
    if (!page && !(await isAppShell(env.ASSETS, request.url))) return response;

    const head = pageHead(page ?? notFoundPage(lang), lang);
    const headers = new Headers(response.headers);
    headers.append("vary", "Accept, Accept-Language");
    // It names index.html, which stays the same when a page's texts or the language change.
    headers.delete("etag");
    return writeHead(new Response(response.body, { status: page ? 200 : 404, headers }), head);
  } catch (error) {
    console.error("page head:", error);
    return response;
  }
};

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;
  const { pathname } = new URL(request.url);

  if (isRemovedFile(pathname)) return notFoundResponse();

  if (pathname.startsWith("/assets/")) {
    const response = await context.next();
    return isHtml(response) ? notFoundResponse() : response;
  }

  const accept = request.headers.get("accept") ?? "";
  const wantsMarkdown = accept.includes("text/markdown") && !accept.includes("text/html");

  if (!wantsMarkdown) return pageResponse(context);

  const path = pagePath(pathname);
  if (path === "/") return markdownResponse(homeMarkdown());
  if (path === "/projects") return markdownResponse(projectsListMarkdown());
  if (path === "/resume") return markdownResponse(resumeMarkdown());
  if (path === "/contact") return markdownResponse(contactMarkdown());

  const projectMatch = path.match(/^\/projects\/([^/]+)$/);
  if (projectMatch) {
    const markdown = projectDetailMarkdown(projectMatch[1]);
    if (markdown) return markdownResponse(markdown);
  }

  return pageResponse(context);
};
