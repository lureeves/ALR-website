/**
 * Automatic mobile & desktop image optimizer for Advanced Lighting Resource.
 *
 * Scans assets/images/projects/ for JPG/PNG/WebP photos, generates:
 *   - 800w WebP (fast mobile download)
 *   - 1600w WebP (crisp desktop / lightbox view)
 * inside assets/images/optimized/ and writes manifest.json so app.js
 * can serve responsive <picture> elements automatically.
 *
 * Runs automatically in GitHub Actions on every deploy.
 */

import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE_DIR = "assets/images/projects";
const OUT_DIR = "assets/images/optimized";
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");
const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const entries = await fs.readdir(SOURCE_DIR, { withFileTypes: true });
  const manifest = {};

  for (const entry of entries) {
    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name).toLowerCase();
    if (!SUPPORTED_EXTS.has(ext)) continue;

    const baseName = path.basename(entry.name, ext);
    const inputPath = path.join(SOURCE_DIR, entry.name);
    const mobileFile = `${baseName}-800.webp`;
    const desktopFile = `${baseName}-1600.webp`;
    const mobilePath = path.join(OUT_DIR, mobileFile);
    const desktopPath = path.join(OUT_DIR, desktopFile);

    await sharp(inputPath)
      .rotate() // Respect EXIF orientation from phones/cameras
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(mobilePath);

    await sharp(inputPath)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(desktopPath);

    const key = path.posix.join("assets/images/projects", entry.name);
    manifest[key] = {
      mobile: path.posix.join("assets/images/optimized", mobileFile),
      desktop: path.posix.join("assets/images/optimized", desktopFile),
    };

    console.log(`Optimized ${key} -> ${mobileFile}, ${desktopFile}`);
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Wrote ${MANIFEST_PATH} (${Object.keys(manifest).length} photos).`);
}

run().catch((err) => {
  console.error("Image optimization failed:", err);
  process.exit(1);
});
