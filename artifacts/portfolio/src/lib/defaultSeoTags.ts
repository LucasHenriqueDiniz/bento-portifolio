/**
 * index.html carries a default description and Open Graph/Twitter tags, marked with
 * `data-default-seo`, for crawlers that do not run JavaScript (link previews, for example).
 * Every page then renders its own set through `<SEO>`. React 19 adds those next to the
 * defaults instead of replacing them, so without this a project page ends up with two
 * descriptions and two og:title tags, the generic one first.
 *
 * Call it before the first render: once React has rendered, it may have adopted a default tag
 * whose content matched its own, and removing that one would leave the page without it.
 */
export function removeDefaultSeoTags(doc: Document = document): void {
  doc.head.querySelectorAll("meta[data-default-seo]").forEach((tag) => tag.remove());
}
