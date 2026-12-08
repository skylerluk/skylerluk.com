// Order the portfolio's images for the warm-up queue: the rail stickers first
// (small, and on screen the moment you enter), then every project's
// screenshots, starting with the project you'll land on and moving outwards.

import { getProjects } from '../data'
import { warmImages } from '../lib/warmImages'

export function warmAssets(startIndex = 0, opts?: { front?: boolean }) {
  const projects = getProjects()
  const start = Math.max(0, Math.min(projects.length - 1, startIndex))
  const order = projects
    .map((_, i) => i)
    .sort((a, b) => Math.abs(a - start) - Math.abs(b - start) || a - b)
  const logos = projects.map((p) => p.logo).filter((s): s is string => Boolean(s))
  const shots = order.flatMap((i) => projects[i].screenshots.map((s) => s.src))
  warmImages([...logos, ...shots], opts)
}

/** Index of the project named in the URL hash (#sailor), else 0. */
export function hashIndex(): number {
  const id = decodeURIComponent(window.location.hash.replace(/^#/, ''))
  const i = getProjects().findIndex((p) => p.id === id)
  return i === -1 ? 0 : i
}
