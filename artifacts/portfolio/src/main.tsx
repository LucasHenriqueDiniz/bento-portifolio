import { createRoot } from "react-dom/client";
import i18n, { clearAskedLanguage } from "@/i18n";
import { setBaseUrl } from "@/lib/apiClient";
import { removeDefaultSeoTags } from "@/lib/defaultSeoTags";
import { registerWebMcpTools } from "@/lib/webmcp";
import App from "./App";
import { preloadPage } from "./routes";
import "./index.css";

const envApiUrl = import.meta.env.VITE_API_URL || "";
const isBrowser = typeof window !== "undefined";
const isProdHost = isBrowser && !["localhost", "127.0.0.1"].includes(window.location.hostname);
const isLocalApi = /localhost|127\.0\.0\.1/.test(envApiUrl);

setBaseUrl(isProdHost && isLocalApi ? "" : envApiUrl);

/**
 * Takes over the HTML the server sent with the page's content in it (scripts/prerender.mjs).
 *
 * It is a fresh render in its place, not a hydration: the first render already depends on what only
 * the browser knows (the theme, the answers kept from the last visit, the clock), so it does not
 * match the server's, and hydration takes any difference as an error. React swaps one for the other
 * in a single step, and FirstPage keeps the entrances from playing again.
 */
async function start() {
  const root = document.getElementById("root")!;
  const { documentElement: html } = document;
  clearAskedLanguage();

  // The visitor picked the other language here, so index.html kept the server's text out of sight.
  if (!html.lang.startsWith(i18n.language)) root.replaceChildren();
  delete html.dataset.otherLanguage;

  const fromServer = root.childElementCount > 0;
  // The page's code comes first, or the loading page would replace what is on the screen. If it does
  // not come, the page finds out when it renders, and ErrorBoundary deals with it.
  if (fromServer) await preloadPage(window.location.pathname).catch(() => {});

  removeDefaultSeoTags();
  createRoot(root).render(<App fromServer={fromServer} />);
}

void start();
registerWebMcpTools();
