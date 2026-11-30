import { defineConfig } from "vite";
import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";

// The app uses classic <script> tags and runtime paths (photos/, music/) that
// Vite can't trace, so they are copied into dist/ unchanged after the build.
const RUNTIME_DIRS = ["js", "photos", "music"];

function copyRuntimeFiles() {
  let outDir;
  return {
    name: "copy-runtime-files",
    apply: "build",
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() {
      for (const dir of RUNTIME_DIRS) {
        if (existsSync(dir)) cpSync(dir, resolve(outDir, dir), { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: "./",            // relative paths: dist/ works on any host or sub-folder
  appType: "mpa",        // missing photos/music return a real 404, not index.html
  server: { port: 5173 },
  plugins: [copyRuntimeFiles()],
});
