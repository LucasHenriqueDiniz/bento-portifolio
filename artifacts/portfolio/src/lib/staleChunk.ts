// What each browser says when the file of a lazy page does not load: Chrome, Firefox, Safari,
// and Vite for the page's CSS. A tab left open during a deploy asks for a file that is gone.
const LOAD_FAILURE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

const RELOADED_AT_KEY = "portfolio:chunk-reload-at";
// Longer than a request can hang, or a file that takes minutes to fail would reload forever.
const RETRY_AFTER_MS = 10 * 60_000;

export const isChunkLoadError = (error: unknown) => error instanceof Error && LOAD_FAILURE.test(error.message);

/** Takes note of the reload and says whether it may happen, so a file that is really missing does not loop. */
function claimReload(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT_KEY));
    if (last && Date.now() - last < RETRY_AFTER_MS) return false;
    sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
    return true;
  } catch {
    return false; // Nowhere to take note, so nothing would stop a loop.
  }
}

// `navigator.onLine` stays true on a Wi-Fi with no internet, so this asks the site itself.
const siteAnswers = () =>
  fetch(import.meta.env.BASE_URL, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(5000) }).then(
    (response) => response.ok,
    () => false
  );

export const reloadPage = () => window.location.reload();

/**
 * Reloads to get the current version of the page. False when it did not: it was tried a moment
 * ago, or the site is out of reach and a reload would trade it for the browser's own error page.
 */
export async function reloadForNewVersion(): Promise<boolean> {
  if (!(await siteAnswers()) || !claimReload()) return false;
  reloadPage();
  return true;
}
