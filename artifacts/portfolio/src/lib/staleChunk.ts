// What each browser says when the file of a lazy page does not load: Chrome, Firefox, Safari,
// and Vite for the page's CSS. A tab left open during a deploy asks for a file that is gone.
const LOAD_FAILURE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

const RELOADED_AT_KEY = "portfolio:chunk-reload-at";
const RETRY_AFTER_MS = 60_000;

export const isChunkLoadError = (error: unknown) => error instanceof Error && LOAD_FAILURE.test(error.message);

/**
 * True when reloading is worth trying, and takes note of it: at most once a minute, so a file
 * that is really missing ends in the error screen instead of a loop.
 */
export function claimReload(now = Date.now()): boolean {
  // Offline, a reload would trade the site for the browser's own error page.
  if (navigator.onLine === false) return false;
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT_KEY));
    if (last && now - last < RETRY_AFTER_MS) return false;
    sessionStorage.setItem(RELOADED_AT_KEY, String(now));
    return true;
  } catch {
    return false; // Nowhere to take note, so nothing would stop a loop.
  }
}

export const reloadPage = () => window.location.reload();
