import { execFileSync } from "child_process";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dirname, "..");
const SITE_URL = "https://lucashdo.com";

// The files with what each page says. A page's lastmod is the date of the last commit that touched
// any of them, so it moves when the content changed. Search engines stop reading a lastmod that moves
// with every deploy, so the code of the pages is left out where the texts are not in it. So are the
// descriptions for search results, in common.json, a file every page shares.
const texts = (name) => ["pt", "en"].map((lang) => `src/i18n/locales/${lang}/${name}.json`);
const PROJECTS_FILE = "src/constants/projects.ts";
const CAREER = ["jobExperiences", "academicExperiences", "skillsData"].map((name) => `src/constants/${name}.ts`);
const ROUTE_SOURCES = {
  "/": [PROJECTS_FILE, ...CAREER, "src/constants/contacts.ts", "src/constants/personSchema.ts", "src/constants/voxelGame.ts", "src/components/home/photos.ts", ...texts("home")],
  "/projects": [PROJECTS_FILE, ...texts("projects")],
  "/resume": [PROJECTS_FILE, ...CAREER, "src/constants/languages.ts", "src/constants/publications.ts", ...texts("resume")],
  "/contact": ["src/pages/contact.tsx", "src/constants/contacts.ts"],
  "/gallery": ["src/constants/gallery.ts", "public/gallery", ...texts("gallery")],
  "/donate": ["src/pages/donate.tsx"],
  "/apps/teste-de-qi": ["src/constants/apps.ts", "public/apps/teste-de-qi", ...texts("apps")],
  "/games/voxel-zombie": ["src/pages/voxel-game.tsx", "src/constants/voxelGame.ts", "src/constants/devlog.ts", "public/games/voxel-zombie", ...texts("game")],
};

/**
 * The projects in the text of projects.ts: the lines each one takes, its first and last included,
 * without the braces around them, which change when a neighbor comes or goes, and its pictures.
 */
export function listProjects(projectsSource) {
  const lines = projectsSource.split("\n");
  return [...projectsSource.matchAll(/id:\s*"([^"]+)"/g)].map((match) => {
    const first = projectsSource.slice(0, match.index).split("\n").length;
    const length = lines.slice(first).findIndex((line) => /^ {2}\}/.test(line));
    const last = length < 0 ? lines.length : first + length;
    const text = lines.slice(first - 1, last).join("\n");
    const images = [...text.matchAll(/"(\/projects\/[^"]+\.\w+)"/g)].map((image) => `public${image[1]}`);
    return { id: match[1], first, last, images: [...new Set(images)] };
  });
}

export function listRoutes(projectsSource) {
  return [
    ...Object.keys(ROUTE_SOURCES).map((route) => ({ route, sources: ROUTE_SOURCES[route] })),
    ...listProjects(projectsSource).map(({ id, first, last, images }) => ({
      route: `/projects/${id}`,
      sources: images,
      lines: { file: PROJECTS_FILE, first, last },
    })),
  ];
}

const git = (args, cwd) =>
  execFileSync("git", args, { cwd, encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trim();

const isShallow = (cwd) => git(["rev-parse", "--is-shallow-repository"], cwd) !== "false";

// Hosted builds (Cloudflare Pages) clone only the latest commit. Fetching the rest of
// the history lets the dates be read; when the fetch is not possible the clone stays
// shallow and the sitemap goes out without lastmod.
export function ensureHistory(cwd = root) {
  try {
    if (!isShallow(cwd)) return true;
    execFileSync("git", ["fetch", "--quiet", "--unshallow"], { cwd, stdio: "ignore", timeout: 60_000 });
    return !isShallow(cwd);
  } catch {
    return false;
  }
}

// Date (YYYY-MM-DD) of the last commit touching the paths, or null when git cannot say:
// no git, no history for the paths, or a shallow clone, where every file looks as if it
// changed in the one commit that was fetched.
export function lastCommitDate(paths, cwd = root) {
  try {
    if (isShallow(cwd)) return null;
    const out = git(["log", "-1", "--format=%cs", "--", ...paths], cwd);
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

/** Date (YYYY-MM-DD) of the last commit that changed some lines of a file, or took lines from there. */
export function lastLinesDate({ file, first, last }, cwd = root) {
  try {
    if (isShallow(cwd)) return null;
    const out = git(["log", "-1", "--format=%cs", "-s", `-L${first},${last}:${file}`], cwd);
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

export function renderSitemap(entries) {
  const urls = entries
    .map(
      ({ route, lastmod }) => `  <url>
    <loc>${SITE_URL}${route}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}    <changefreq>${route === "/" ? "weekly" : "monthly"}</changefreq>
  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

/**
 * Writes sitemap.xml into the build output. It is generated, so it is not committed:
 * a URL whose date git cannot tell gets no lastmod rather than an invented one.
 */
export function generateSitemap(outFile = path.join(root, "dist/public/sitemap.xml")) {
  if (!ensureHistory()) console.warn("sitemap: no git history available, writing it without lastmod");
  const projectsSource = readFileSync(path.join(root, "src/constants/projects.ts"), "utf-8");
  const entries = listRoutes(projectsSource).map(({ route, sources, lines }) => {
    // A project shares its file with all the others, so what counts is its own lines.
    const dates = [lines ? lastLinesDate(lines) : null, sources.length ? lastCommitDate(sources) : null];
    return { route, lastmod: dates.filter(Boolean).sort().pop() ?? null };
  });
  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, renderSitemap(entries));
  const dated = entries.filter((entry) => entry.lastmod).length;
  console.log(`Generated sitemap.xml with ${entries.length} routes (${dated} with a lastmod from git)`);
  return entries;
}
