/**
 * prepare-assets.mjs
 * Processes raw Google Flow studio images from ./raw/ into aligned, alpha-cutout WebP assets in ./public/assets/
 * Preserves full 9:16 portrait framing (768x1376) so handheld bags are never cropped,
 * normalizes product shots to pure #FFFFFF (zero gray box), and outputs exact hotspots in manifest.json.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const RAW_DIR = path.resolve('raw');
const OUT_DIR = path.resolve('public/assets');

// Native 9:16 aspect ratio of Google Flow portraits so hands & handheld bags are 100% visible
const MODEL_W = 768;
const MODEL_H = 1376;
const PRODUCT_SIZE = 768;

const BAG_IDS = [
  'noir-chain',
  'oxblood-tote',
  'ivory-baguette',
  'cognac-saddle',
  'silver-bucket',
  'emerald-box',
];

/**
 * Flood-fill from image borders to remove pure white studio background (#FFFFFF)
 * with clean edge de-fringing so there is no white halo around her silhouette,
 * while preserving cream trousers and keeping arm-to-torso gaps transparent.
 */
function removeStudioWhiteBackground(rgba, width, height) {
  const visited = new Uint8Array(width * height);
  const bgMask = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const isNearWhite = (idx) => {
    const r = rgba[idx * 4];
    const g = rgba[idx * 4 + 1];
    const b = rgba[idx * 4 + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma >= 228 && maxC - minC <= 24;
  };

  const enqueue = (x, y) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    if (isNearWhite(idx)) {
      visited[idx] = 1;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  // Interior pure-white gaps between arms and torso
  const minY = Math.floor(height * 0.24);
  const maxY = Math.floor(height * 0.85);
  for (let y = minY; y < maxY; y++) {
    for (let x = Math.floor(width * 0.18); x < Math.floor(width * 0.82); x++) {
      const idx = y * width + x;
      if (bgMask[idx]) continue;
      const r = rgba[idx * 4];
      const g = rgba[idx * 4 + 1];
      const b = rgba[idx * 4 + 2];
      if (r >= 243 && g >= 243 && b >= 243 && Math.max(r, g, b) - Math.min(r, g, b) <= 8) {
        bgMask[idx] = 1;
      }
    }
  }

  // Clean 1px edge de-fringe + smooth anti-aliased alpha
  const out = Buffer.from(rgba);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (bgMask[idx]) {
        out[idx * 4 + 3] = 0;
        continue;
      }

      let bgNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          if (bgMask[ny * width + nx]) bgNeighbors++;
        }
      }

      if (bgNeighbors > 0) {
        const r = out[idx * 4];
        const g = out[idx * 4 + 1];
        const b = out[idx * 4 + 2];
        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;

        // If boundary pixel is bright & low-saturation (white studio fringe), fade cleanly
        if (luma > 0.76 && sat < 0.14) {
          const fade = Math.max(0, Math.min(1, (0.91 - luma) / 0.15));
          out[idx * 4 + 3] = Math.round(out[idx * 4 + 3] * fade);
        } else {
          out[idx * 4 + 3] = Math.round(out[idx * 4 + 3] * (1 - bgNeighbors * 0.06));
        }
      }
    }
  }
  return out;
}

/**
 * Push near-white studio background pixels on product catalogue shots to pure #FFFFFF
 * so mix-blend-mode: multiply leaves zero visible square box inside cards.
 */
function normalizeProductWhite(rgba, width, height) {
  const out = Buffer.from(rgba);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    const r = out[o];
    const g = out[o + 1];
    const b = out[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    if (luma >= 235 && maxC - minC <= 18) {
      out[o] = 255;
      out[o + 1] = 255;
      out[o + 2] = 255;
    } else if (luma >= 220 && maxC - minC <= 14) {
      // Soft ramp into pure white to avoid harsh product shadows clipping
      const t = (luma - 220) / 15;
      out[o] = Math.round(r + (255 - r) * t);
      out[o + 1] = Math.round(g + (255 - g) * t);
      out[o + 2] = Math.round(b + (255 - b) * t);
    }
  }
  return out;
}

function findBagHotspot(baseRgba, lookRgba, width, height) {
  let sumX = 0;
  let sumY = 0;
  let sumW = 0;

  const yStart = Math.floor(height * 0.22);
  const yEnd = Math.floor(height * 0.96);

  for (let y = yStart; y < yEnd; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const idx = (y * width + x) * 4;
      if (lookRgba[idx + 3] < 128) continue;

      const dr = Math.abs(lookRgba[idx] - baseRgba[idx]);
      const dg = Math.abs(lookRgba[idx + 1] - baseRgba[idx + 1]);
      const db = Math.abs(lookRgba[idx + 2] - baseRgba[idx + 2]);
      const diff = (dr + dg + db) / 3;

      if (diff > 42) {
        const w = (diff - 42) * (diff - 42);
        sumX += x * w;
        sumY += y * w;
        sumW += w;
      }
    }
  }

  if (sumW < 1000) return { x: 0.5, y: 0.62 };
  return {
    x: Number((sumX / sumW / width).toFixed(4)),
    y: Number((sumY / sumW / height).toFixed(4)),
  };
}

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function findRawFile(stem) {
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const p = path.join(RAW_DIR, `${stem}${ext}`);
    if (await fileExists(p)) return p;
  }
  return null;
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const manifest = { generatedAt: new Date().toISOString(), hotspots: {}, hasVideo: false };

  const basePath = await findRawFile('model-base');
  let baseRgba = null;
  if (basePath) {
    console.log(`Processing base model: ${path.basename(basePath)}`);
    const { data } = await sharp(basePath)
      .resize(MODEL_W, MODEL_H, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    baseRgba = removeStudioWhiteBackground(data, MODEL_W, MODEL_H);
    await sharp(baseRgba, { raw: { width: MODEL_W, height: MODEL_H, channels: 4 } })
      .webp({ quality: 92, alphaQuality: 96 })
      .toFile(path.join(OUT_DIR, 'model.webp'));
    console.log('  -> Saved public/assets/model.webp');
  }

  for (const id of BAG_IDS) {
    const prodPath = await findRawFile(`p-${id}`);
    if (prodPath) {
      const { data } = await sharp(prodPath)
        .resize(PRODUCT_SIZE, PRODUCT_SIZE, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const cleanProd = normalizeProductWhite(data, PRODUCT_SIZE, PRODUCT_SIZE);
      await sharp(cleanProd, { raw: { width: PRODUCT_SIZE, height: PRODUCT_SIZE, channels: 4 } })
        .webp({ quality: 92 })
        .toFile(path.join(OUT_DIR, `p-${id}.webp`));
      console.log(`  -> Saved public/assets/p-${id}.webp (pure #FFFFFF normalized)`);
    }

    const lookPath = await findRawFile(`m-${id}`);
    if (lookPath) {
      const { data } = await sharp(lookPath)
        .resize(MODEL_W, MODEL_H, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const cutRgba = removeStudioWhiteBackground(data, MODEL_W, MODEL_H);
      await sharp(cutRgba, { raw: { width: MODEL_W, height: MODEL_H, channels: 4 } })
        .webp({ quality: 92, alphaQuality: 96 })
        .toFile(path.join(OUT_DIR, `m-${id}.webp`));

      if (baseRgba) {
        manifest.hotspots[id] = findBagHotspot(baseRgba, cutRgba, MODEL_W, MODEL_H);
      }
      console.log(`  -> Saved public/assets/m-${id}.webp (hotspot: ${JSON.stringify(manifest.hotspots[id] || 'default')})`);
    }
  }

  for (const name of ['atelier-film.mp4', 'editorial.mp4', 'hero.mp4']) {
    const vp = path.join(RAW_DIR, name);
    if (await fileExists(vp)) {
      await fs.copyFile(vp, path.join(OUT_DIR, 'atelier-film.mp4'));
      manifest.hasVideo = true;
      break;
    }
  }

  await fs.writeFile(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('Done! Full-frame 9:16 cutouts & pure-white product assets ready.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
