// Copies the Sveltia CMS editor (admin panel) into dist/admin after the build,
// so the admin page doesn't depend on an outside CDN.
import fs from "node:fs";
import path from "node:path";

const from = path.resolve("node_modules/@sveltia/cms/dist");
const to = path.resolve("dist/admin");

fs.cpSync(from, to, {
  recursive: true,
  filter: (src) => !src.endsWith(".map") && !src.endsWith(".mjs"),
});
console.log("Copied Sveltia CMS into dist/admin");
