// Render each blog cover SVG to a 1200x630 PNG twin for og:image and schema.
// Social networks do not render SVG previews, so the PNG is what gets shared;
// the SVG stays the on-page image. Re-run after editing any cover.svg:
//   node scripts/render-blog-covers.mjs
import sharp from 'sharp';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/blog/', import.meta.url));

for (const slug of readdirSync(root)) {
  const svg = join(root, slug, 'cover.svg');
  if (!existsSync(svg)) continue;
  const png = svg.replace(/\.svg$/, '.png');
  await sharp(svg, { density: 144 }).resize(1200, 630).png({ compressionLevel: 9 }).toFile(png);
  console.log(`rendered ${slug}/cover.png`);
}
