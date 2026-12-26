import { spawn } from "child_process";
import process from "process";
import { generateSitemap } from "./generate-sitemap.mjs";
import { prerender } from "./prerender.mjs";
import { writePreviews } from "./previews.mjs";

const start = Date.now();

// Safety timer: force exit if build hangs
setTimeout(() => {
  console.error("Build timeout — forcing exit");
  process.exit(1);
}, 300_000);

writePreviews();

const child = spawn("npx", ["vite", "build", "--config", "vite.config.ts"], {
  stdio: "inherit",
  shell: true,
  windowsHide: true,
});

child.on("close", async (code) => {
  if (code === 0) {
    // After the build: Vite empties the output directory first.
    generateSitemap();
    try {
      await prerender();
    } catch (error) {
      // A page with no content in its HTML is what this step exists to avoid, so it does not go out.
      console.error("Prerender failed:", error);
      process.exit(1);
    }
    const duration = ((Date.now() - start) / 1000).toFixed(2);
    console.log(`Build completed in ${duration}s`);
  } else {
    console.error(`Build failed with code ${code}`);
  }
  // Hard exit to prevent Windows PowerShell from hanging on open handles
  process.exit(code ?? 1);
});

child.on("error", (err) => {
  console.error("Build spawn error:", err);
  process.exit(1);
});
