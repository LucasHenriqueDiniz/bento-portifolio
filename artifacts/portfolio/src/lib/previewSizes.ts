// The size of the pictures of link previews. Who shows a link can then draw it large the first time it is shared, before
// having the picture. previewSizes.test.ts measures the files.

const PROJECT = [1200, 750] as const;

/** Those that are not in the size of a project's cover. */
const OTHERS: Record<string, readonly [width: number, height: number]> = {
  "/share/crab-beach-pt.png": [1200, 630],
  "/share/crab-beach-en.png": [1200, 630],
  "/games/voxel-zombie/capa.jpg": [1200, 630],
  "/projects/previews/clearcut.jpg": [1200, 617],
  "/projects/previews/context-tools.jpg": [1200, 578],
  "/projects/previews/gocronometer-mcp.jpg": [1200, 600],
  "/projects/previews/hypixel-daily-skip.jpg": [1200, 599],
  "/projects/previews/include-gurias.jpg": [1200, 599],
  "/projects/previews/instagram-enhancer.jpg": [1200, 800],
  "/projects/previews/mannco-enhancer.jpg": [1200, 675],
  "/projects/previews/resgate-rs.jpg": [837, 438],
  "/projects/previews/simple-extension-boilerplate.jpg": [1200, 578],
  "/projects/previews/simple-overlay-timer.jpg": [1200, 652],
};

export const sizeOfPreview = (path: string) => OTHERS[path] ?? PROJECT;
