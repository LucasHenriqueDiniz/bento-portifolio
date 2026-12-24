import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "vite";
import { listRoutes } from "./generate-sitemap.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LANGS = ["pt", "en"];

/**
 * Writes what each page shows as a file of HTML, in both languages, for functions/_middleware.ts to
 * put inside the page it sends: without it, whoever does not run JavaScript gets an empty page.
 * They are .txt because Pages answers "/x.html" with a redirect to "/x".
 */
export async function prerender(outDir = path.join(root, "dist/public/server-html")) {
  process.env.NODE_ENV = "production";
  const vite = await createServer({
    configFile: path.join(root, "vite.config.ts"),
    mode: "production",
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    // Its package has the ES modules under a name Node does not look for.
    ssr: { noExternal: ["gsap"] },
  });
  try {
    const { renderPage } = await vite.ssrLoadModule("/src/prerender.tsx");
    const projectsSource = readFileSync(path.join(root, "src/constants/projects.ts"), "utf-8");
    // These are for who comes from the project's own site or from the store, so the sitemap leaves them out.
    const { causes } = await vite.ssrLoadModule("/src/constants/causes.ts");
    const { apps } = await vite.ssrLoadModule("/src/constants/apps.ts");
    // Any address with no page renders the not-found page.
    const addresses = [...listRoutes(projectsSource).map(({ route }) => route), ...causes.map(({ slug }) => `/donate/${slug}`), ...apps.map(({ slug }) => `/apps/${slug}`), "/not-found"];
    for (const lang of LANGS) {
      for (const address of addresses) {
        const file = path.join(outDir, lang, `${address === "/" ? "index" : address.slice(1)}.txt`);
        mkdirSync(path.dirname(file), { recursive: true });
        // One at a time: the language belongs to the whole module.
        writeFileSync(file, await renderPage(address, lang));
      }
    }
    console.log(`Prerendered ${addresses.length} pages in ${LANGS.length} languages`);
  } finally {
    await vite.close();
  }
}
