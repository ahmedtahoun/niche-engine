// Cuts the white bag out of each coffee photo, so the store can place it on any colour.
//   node scripts/cut-bags.mjs
// apps/web/public/products/coffee/<slug>.webp → apps/web/public/brands/coffee/bags/<slug>.webp (transparent, 420 px wide)
// Works on the studio photos made by brand/cairo-roast/labels.mjs: one straight white bag on a sand background.
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const sharp = createRequire(path.join(root, 'apps/web/package.json'))('sharp');
const from = path.join(root, 'apps/web/public/products/coffee');
const to = path.join(root, 'apps/web/public/brands/coffee/bags');
mkdirSync(to, { recursive: true });

/** The smallest convex shape around the points (the bag has straight sides). */
function hull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const out = [];
    for (const q of list) {
      while (out.length > 1 && (out.at(-1)[0] - out.at(-2)[0]) * (q[1] - out.at(-2)[1]) - (out.at(-1)[1] - out.at(-2)[1]) * (q[0] - out.at(-2)[0]) <= 0) out.pop();
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(pts), ...half(pts.reverse())];
}

const photos = readdirSync(from).filter((f) => f.endsWith('.webp') && !/-(sm|md)\.webp$/.test(f) && !['discovery-box.webp', 'lifestyle-bags.webp'].includes(f));
for (const file of photos) {
  const src = path.join(from, file);
  const { data, info: { width: w, height: h } } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const edge = [];
  for (let y = 0; y < h; y++) {
    let run = 0, first = -1, last = -1;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3, max = Math.max(data[i], data[i + 1], data[i + 2]), min = Math.min(data[i], data[i + 1], data[i + 2]);
      if (max - min < 14 && min > 195) { if (++run >= 6) { if (first < 0) first = x - 5; last = x; } } else run = 0; // bag white: bright and grey, never sand
    }
    if (last - first > w * 0.2) edge.push([first, y], [last, y]);
  }
  const shape = hull(edge), xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys);
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon points="${shape.join(' ')}" fill="#fff"/></svg>`);
  const cut = await sharp(src).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const out = path.join(to, file);
  await sharp(cut).extract({ left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }).resize(420).webp({ quality: 82, effort: 6 }).toFile(out);
  console.log(`${path.relative(root, out)}  ${Math.round(statSync(out).size / 1024)} KB`);
}
