// Builds the 12 intro stickers into public/assets/intro/<name>.webp.
//
//   node scripts/intro-stickers.mjs <source-dir>
//
// For each sticker, a full-size transparent PNG at <source-dir>/<name>.png is
// trimmed, resized to MAX px on its long edge and saved as a small alpha WebP.
// If no source PNG exists yet, a labelled paper-cutout placeholder is written
// instead, so the intro never shows a broken image. Drop the real PNG in and
// rerun to replace a placeholder.
import sharp from 'sharp'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const MAX = 560
const SMALL = 320 // phones
const OUT = resolve('public/assets/intro')
const src = process.argv[2] ? resolve(process.argv[2]) : null

// name → placeholder label, tint, aspect (w/h)
const STICKERS = {
  'macbook-left': ['macbook', '#b9b6ae', 1.5],
  'photo-right': ['photo', '#c9b79c', 0.74],
  frisbee: ['frisbee', '#9fb39a', 2.4],
  dumbbell: ['dumbbell', '#8f8b84', 1.5],
  passport: ['passport', '#a5524d', 0.82],
  singing: ['mic', '#b8b2a6', 0.7],
  pachinko: ['pachinko', '#c98f5b', 0.68],
  sapiens: ['sapiens', '#d9c9a3', 0.68],
  writing: ['notebook\n+ pen', '#a9b7c4', 0.85],
  udon: ['udon', '#d8b48a', 1.25],
  hiking: ['hiking\nboots', '#8e7357', 1.1],
  running: ['running\nshoe', '#c87c6a', 1.6],
}

// A wobbly, scissor-cut outline: a rounded rectangle whose edge is nudged in and
// out at irregular intervals (deterministic per name, so reruns are stable).
function outline(w, h, inset, seed) {
  let s = seed
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const pts = []
  const steps = 44
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const cx = Math.cos(t), cy = Math.sin(t)
    // superellipse → squarish with soft corners
    const k = 0.35
    const x = Math.sign(cx) * Math.abs(cx) ** k, y = Math.sign(cy) * Math.abs(cy) ** k
    const jitter = (rand() - 0.5) * 7
    pts.push([w / 2 + x * (w / 2 - inset + jitter), h / 2 + y * (h / 2 - inset + jitter)])
  }
  return 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join('L') + 'Z'
}

function placeholder(name, [label, tint, aspect]) {
  const w = aspect >= 1 ? MAX : Math.round(MAX * aspect)
  const h = aspect >= 1 ? Math.round(MAX / aspect) : MAX
  const seed = [...name].reduce((a, c) => a + c.charCodeAt(0) * 31, 7)
  const lines = label.split('\n')
  const fs = Math.round(Math.min(w, h) * 0.14)
  const text = lines
    .map((l, i) => `<tspan x="50%" dy="${i === 0 ? -((lines.length - 1) * 0.6) : 1.2}em">${l}</tspan>`)
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><filter id="g"><feTurbulence baseFrequency=".9" numOctaves="2" seed="${seed % 97}"/>
  <feColorMatrix values="0 0 0 0 .4 0 0 0 0 .36 0 0 0 0 .3 0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
  <path d="${outline(w, h, 6, seed)}" fill="#fbf8f1"/>
  <path d="${outline(w, h, 28, seed + 3)}" fill="${tint}" opacity=".55"/>
  <path d="${outline(w, h, 6, seed)}" filter="url(#g)"/>
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="Menlo, monospace"
    font-size="${fs}" fill="#4a4842" letter-spacing="-1">${text}</text>
</svg>`
  return sharp(Buffer.from(svg))
}

mkdirSync(OUT, { recursive: true })
let total = 0
for (const [name, spec] of Object.entries(STICKERS)) {
  const png = src && join(src, `${name}.png`)
  const real = png && existsSync(png)
  const base = real
    ? await sharp(png).trim({ threshold: 1 }).resize(MAX, MAX, { fit: 'inside', withoutEnlargement: true }).png().toBuffer()
    : await placeholder(name, spec).png().toBuffer()
  const webp = (img) => img.webp({ quality: 80, alphaQuality: 90, effort: 6, smartSubsample: true })
  // Full size (desktop / high-density) and a small one for phones.
  const file = join(OUT, `${name}.webp`)
  await webp(sharp(base)).toFile(file)
  await webp(sharp(base).resize(SMALL, SMALL, { fit: 'inside' })).toFile(join(OUT, `${name}-${SMALL}.webp`))
  const kb = statSync(file).size / 1024
  const smallKb = statSync(join(OUT, `${name}-${SMALL}.webp`)).size / 1024
  total += kb
  console.log(`${real ? 'real       ' : 'PLACEHOLDER'} ${name.padEnd(13)} ${kb.toFixed(0)} KB  (${SMALL}px ${smallKb.toFixed(0)} KB)`)
}
console.log(`total ${total.toFixed(0)} KB`)
