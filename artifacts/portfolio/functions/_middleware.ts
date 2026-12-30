import { homeMarkdown, projectsListMarkdown, projectDetailMarkdown, resumeMarkdown, contactMarkdown } from "./lib/markdown";
import { findPage, notFoundPage, pagePath, visitorLang } from "./lib/pages";
import { previewFile } from "../src/lib/previews";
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

// Projects that became part of another one, or changed their name: the address goes on to the one of today.
const MOVED: Record<string, string> = {
  "/projects/tubetrace": "/projects/small-web-apps",
  "/projects/sounddeck": "/projects/chimer",
  "/ogImage.png": "/share/crab-beach-en.png",
  "/ogImage-pt.png": "/share/crab-beach-pt.png",
  "/share/beach-en.png": "/share/crab-beach-en.png",
  "/share/beach-pt.png": "/share/crab-beach-pt.png",
};

/** Where an address that asks for a language goes, such as /en: the page is the same in both, and `lang` opens it in that one. */
const inLanguage = ({ pathname, search, origin }: URL): string | null => {
  const [, lang, page] = pathname.match(/^\/(en|pt)(?:\/+|$)(.*)$/i) ?? [];
  if (!lang) return null;
  const to = new URL(`/${page}${search}`, origin);
  to.searchParams.set("lang", lang.toLowerCase());
  return to.href;
};

// Where scripts/prerender.mjs left what each page shows, as HTML. It goes inside the page, so it has
// no address of its own.
const CONTENT_FILES = "/server-html/";

const REFUSED = [...REMOVED_FILES, CONTENT_FILES];

// Pages finds a file by more than one spelling of its address, so this looks for the name anywhere.
const isRefused = (pathname: string) => {
  let address = pathname;
  try {
    address = decodeURIComponent(pathname);
  } catch {
    // Badly escaped: the name is looked for as it came.
  }
  return REFUSED.some((name) => address.toLowerCase().includes(name));
};

const isHtml = (response: Response) => (response.headers.get("content-type") ?? "").includes("text/html");

// The site answers any address with index.html, and public/ has HTML files of its own, such as
// /teste-de-qi/privacy. Only index.html has the tags for link previews. It asks for the file again
// because the answer to a HEAD request has no body to look at.
const isAppShell = async (assets: Fetcher, url: string): Promise<boolean> => {
  const html = await (await assets.fetch(url)).text();
  return html.includes("data-default-seo");
};

/** What the page shows, or nothing when the build left no file for it: the page then waits for React. */
const pageContent = async (assets: Fetcher, requestUrl: string, name: string, lang: string): Promise<string> => {
  try {
    const file = await assets.fetch(new URL(`${CONTENT_FILES}${lang}${name}.txt`, requestUrl).href);
    // A file that is not there is answered with index.html.
    return file.ok && !isHtml(file) ? await file.text() : "";
  } catch (error) {
    console.error("page content:", error);
    return "";
  }
};

// A "<" could end the script in the middle of a text.
const jsonLd = (block: Record<string, unknown>) =>
  `<script type="application/ld+json" data-default-seo>${JSON.stringify(block).replace(/</g, "\\u003c")}</script>`;

// Cloudflare swaps each e-mail address of a page for a link to /cdn-cgi/l/email-protection, which only
// a browser undoes: a robot finds a broken link. These comments, theirs, leave the addresses alone.
const keepEmails = (html: string) => `<!--email_off-->${html}<!--/email_off-->`;

// The marks stay: src/lib/defaultSeoTags.ts removes the marked tags before React writes its own.
const writePage = (response: Response, head: PageHead, content: string): Response => {
  const contents: Record<string, string | null> = {
    description: head.description,
    "og:title": head.title,
    "og:description": head.description,
    "og:image": head.image,
    "og:image:width": head.imageWidth,
    "og:image:height": head.imageHeight,
    "og:image:alt": head.imageAlt,
    "og:type": head.type,
    "og:url": head.url,
    "og:locale": head.locale,
    "twitter:title": head.title,
    "twitter:description": head.description,
    "twitter:image": head.image,
    "twitter:image:alt": head.imageAlt,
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
        head.structuredData.forEach((block) => el.append(jsonLd(block), { html: true }));
      },
    })
    .on("#root", { element: (el) => void (content && el.setInnerContent(keepEmails(content), { html: true })) })
    .transform(response);
};

// Every page is the same index.html, and React writes each page's title, tags and content once it
// runs. Many robots do not run it (link previews, most search engines), so the server puts the page's
// own in the HTML, and answers 404 where React shows the not-found page. If that fails, the page goes
// out as it was.
const pageResponse = async ({ request, env, next }: PageContext): Promise<Response> => {
  const response = await next();
  if (response.status !== 200 || !isHtml(response)) return response;

  try {
    const { pathname, searchParams } = new URL(request.url);
    const lang = visitorLang(request.headers.get("accept-language"), searchParams.get("lang"));
    const page = findPage(pathname, lang);
    if (!page && !(await isAppShell(env.ASSETS, request.url))) return response;

    const head = pageHead(page ?? notFoundPage(lang), lang);
    const content = await pageContent(env.ASSETS, request.url, page ? (page.url ?? "/index") : "/not-found", lang);
    const headers = new Headers(response.headers);
    headers.append("vary", "Accept, Accept-Language");
    // It names index.html, which stays the same when a page's texts or the language change.
    headers.delete("etag");
    return writePage(new Response(response.body, { status: page ? 200 : 404, headers }), head, content);
  } catch (error) {
    console.error("page head:", error);
    return response;
  }
};

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;
  const url = new URL(request.url);
  const { pathname, search } = url;

  if (isRefused(pathname)) return notFoundResponse();

  // Not for good (302): one day each language may have pages of its own.
  const asked = inLanguage(url);
  if (asked) return Response.redirect(asked, 302);

  // The donate page in Portuguese, easier to say to who speaks it: /doar and /doar/jikan. A site may name the project
  // after a question mark, and a link its language, so what comes there goes along.
  const moved = MOVED[pagePath(pathname)] ?? (/^\/doar(\/|$)/i.test(pathname) && pathname.toLowerCase().replace("/doar", "/donate"));
  if (moved) return Response.redirect(new URL(moved + search, request.url).href, 301);

  // No file has the hash of its address. The answer is the picture, not a redirect: some robots do not follow one for a picture.
  const preview = previewFile(pathname);
  if (preview) return context.env.ASSETS.fetch(new Request(new URL(preview, request.url), request));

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
