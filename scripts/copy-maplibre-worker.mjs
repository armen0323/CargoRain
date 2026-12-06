// maplibre-gl loads its web worker from a URL next to its own bundle, which
// Next's bundler renames, so the worker is served from public/ instead (see
// RouteMap's setWorkerUrl). Runs after every install, so it matches the version.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/vendor/maplibre-gl-worker.mjs");
