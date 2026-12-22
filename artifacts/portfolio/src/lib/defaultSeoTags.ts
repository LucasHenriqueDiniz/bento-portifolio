/**
 * The HTML the server sends carries a description, a canonical address and Open Graph/Twitter
 * tags, marked with `data-default-seo`, for crawlers that do not run JavaScript (link previews,
 * for example): index.html has the defaults, and functions/_middleware.ts puts the page's own in
 * their place. Every page then renders its own set through `<SEO>`. React 19 adds those next to the
 * defaults instead of replacing them, so without this a project page ends up with two
 * descriptions and two og:title tags, the generic one first.
 *
 * Call it before the first render: once React has rendered, it may have adopted a default tag
 * whose content matched its own, and removing that one would leave the page without it.
 */
export function removeDefaultSeoTags(doc: Document = document): void {
  doc.head.querySelectorAll("[data-default-seo]:not(title)").forEach((tag) => tag.remove());
}

const defaultTitle = (doc: Document) => doc.head.querySelector("title[data-default-seo]");

/**
 * The title goes later, once the page's own is in the head: most pages load after the first
 * render, and without a title the browser tab shows the address in the meantime.
 */
export function removeDefaultTitle(doc: Document = document): void {
  defaultTitle(doc)?.remove();
}

export const hasDefaultTitle = (doc: Document = document): boolean => defaultTitle(doc) !== null;
