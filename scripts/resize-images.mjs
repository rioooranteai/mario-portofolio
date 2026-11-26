// Generates smaller copies of every project image so pages never ship the
// 3355px originals to a card that is at most ~1000px wide.
//
//   node scripts/resize-images.mjs          # only missing / outdated variants
//   node scripts/resize-images.mjs --force  # rebuild everything
//
// For public/images/projects/argos/01.webp it writes 01.w640.webp,
// 01.w1280.webp and 01.w1920.webp next to it (a .jpg source gets .jpg copies).
// The original stays as is and is still used by the lightbox. Keep WIDTHS in
// sync with lib/asset.ts.
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public", "images", "projects");
const WIDTHS = [640, 1280, 1920];
const QUALITY = 78;
const force = process.argv.includes("--force");

const SOURCE = /\.(webp|jpe?g)$/i;
const isVariant = (name) => /\.w\d+\.(webp|jpe?g)$/i.test(name);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (SOURCE.test(entry.name) && !isVariant(entry.name)) yield full;
  }
}

async function mtime(file) {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return 0;
  }
}

let made = 0;
let skipped = 0;
let before = 0;
let after = 0;

for await (const src of walk(ROOT)) {
  const srcTime = await mtime(src);
  const { width } = await sharp(src).metadata();
  before += (await stat(src)).size;

  for (const w of WIDTHS) {
    const out = src.replace(SOURCE, (ext) => `.w${w}${ext}`);
    if (!force && (await mtime(out)) >= srcTime) {
      skipped++;
      after += (await stat(out)).size;
      continue;
    }
    // Never upscale: a narrow source just gets re-encoded at its own width.
    const img = sharp(src).resize({ width: Math.min(w, width ?? w), withoutEnlargement: true });
    await (/\.webp$/i.test(src)
      ? img.webp({ quality: QUALITY, effort: 6 })
      : img.jpeg({ quality: QUALITY + 4, mozjpeg: true })
    ).toFile(out);
    after += (await stat(out)).size;
    made++;
  }
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(`variants written: ${made}, up to date: ${skipped}`);
console.log(`originals: ${kb(before)} · all variants: ${kb(after)}`);
