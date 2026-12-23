import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";
import i18n from "./i18n";
import type { SiteLang } from "./lib/seo";
import { preloadPage } from "./routes";

// React puts the head's tags, and hints for the images to come, before the page. The server writes
// the head itself (functions/_middleware.ts), and the images are right below the hints.
const HEAD_TAGS = /^(?:<(?:meta|link)\b[^>]*>|<(title|script)\b[^>]*>[\s\S]*?<\/\1>)+/;

/** The HTML of what a page shows, to go inside #root. Runs at build time: scripts/prerender.mjs. */
export async function renderPage(address: string, lang: SiteLang): Promise<string> {
  await i18n.changeLanguage(lang);
  await preloadPage(address);
  const html = renderToStaticMarkup(<App fromServer address={address} />).replace(HEAD_TAGS, "");
  // An error inside a page does not stop React here: it leaves the loading page in its place.
  if (!html.includes("<h1")) throw new Error(`${address} (${lang}) rendered without its content`);
  return html;
}
