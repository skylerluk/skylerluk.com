// Builds the rail's logo stickers into public/assets/rail/<project-id>.webp.
//
//   node scripts/rail-stickers.mjs <source-dir>
//
// <source-dir> holds one full-size transparent PNG per project id (the logo
// printed as a cut-out sticker). Each is trimmed and saved small: the active
// tile shows at ~90 CSS px, so 192 px covers 2x screens.
import sharp from 'sharp'
import { mkdirSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, basename } from 'node:path'

const SIZE = 192
const src = process.argv[2]
if (!src) throw new Error('usage: node scripts/rail-stickers.mjs <source-dir>')
const out = resolve('public/assets/rail')
mkdirSync(out, { recursive: true })
let total = 0
for (const f of readdirSync(src).filter(f => f.endsWith('.png'))) {
  const file = join(out, `${basename(f, '.png')}.webp`)
  await sharp(join(src, f))
    .trim({ threshold: 1 })
    .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(file)
  const kb = statSync(file).size / 1024
  total += kb
  console.log(`${basename(file).padEnd(22)} ${kb.toFixed(1)} KB`)
}
console.log(`total ${total.toFixed(0)} KB`)
