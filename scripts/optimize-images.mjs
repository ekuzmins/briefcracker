// Makes a light, web-sized copy of every image uploaded through the admin.
// public/uploads/<name>.<ext>  ->  dist/uploads/_web/<name>.<ext>.webp  (max 2000px, WebP)
// The originals stay untouched; the site shows the light copy (see webImage() in src/projects.ts).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const from = path.resolve("public/uploads");
const to = path.resolve("dist/uploads/_web");
const isImage = (file) => /\.(png|jpe?g|webp)$/i.test(file);

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (isImage(entry.name)) files.push(full);
  }
};
if (fs.existsSync(from)) walk(from);

let before = 0;
let after = 0;
for (const file of files) {
  const out = path.join(to, `${path.relative(from, file)}.webp`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  try {
    await sharp(file)
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(out);
    before += fs.statSync(file).size;
    after += fs.statSync(out).size;
  } catch (error) {
    console.warn(`Could not optimise ${file}: ${error.message}`);
  }
}
console.log(
  `Optimised ${files.length} uploaded images: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`,
);
