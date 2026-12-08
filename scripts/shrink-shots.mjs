// Caps every project screenshot at the largest size the site ever shows it.
//
//   node scripts/shrink-shots.mjs
//
// Phone captures (portrait) show at most ~230 CSS px wide, landscape browser
// shots at most ~760 CSS px, so at 2x screens 640 px and 1440 px are plenty.
// Idempotent: files already within their cap are left alone.
import sharp from 'sharp'
import { readdirSync, statSync, renameSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'public/assets'
const SKIP = new Set(['intro', 'rail', 'about'])
const PORTRAIT_W = 640
const LANDSCAPE_W = 1440
const QUALITY = 78

for (const dir of readdirSync(ROOT)) {
  if (SKIP.has(dir) || !statSync(join(ROOT, dir)).isDirectory()) continue
  for (const f of readdirSync(join(ROOT, dir)).filter((f) => /^\d+\.webp$/.test(f))) {
    const file = join(ROOT, dir, f)
    const { width, height } = await sharp(file).metadata()
    const cap = height > width ? PORTRAIT_W : LANDSCAPE_W
    if (width <= cap) continue
    const before = statSync(file).size
    await sharp(file).resize({ width: cap }).webp({ quality: QUALITY, effort: 6 }).toFile(file + '.tmp')
    renameSync(file + '.tmp', file)
    console.log(`${file}: ${width}px ${Math.round(before / 1024)} KB -> ${cap}px ${Math.round(statSync(file).size / 1024)} KB`)
  }
}
