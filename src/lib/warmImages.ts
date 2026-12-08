// A tiny background image queue: fetch images into the browser cache ahead of
// need, a few at a time and at low priority, so they never compete with what
// is on screen. Calling it again with `front` moves those images to the head
// of the line (e.g. the project someone just jumped to).

const MAX_IN_FLIGHT = 3
const started = new Set<string>()
const queue: string[] = []
let inFlight = 0

function pump() {
  while (inFlight < MAX_IN_FLIGHT && queue.length > 0) {
    const src = queue.shift()!
    started.add(src)
    inFlight++
    const img = new Image()
    img.decoding = 'async'
    // Chromium/Safari hint; ignored where unsupported.
    ;(img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'low'
    img.onload = img.onerror = () => {
      inFlight--
      pump()
    }
    img.src = src
  }
}

export function warmImages(srcs: string[], { front = false } = {}) {
  const fresh = srcs.filter((s) => s && !started.has(s))
  for (const s of fresh) {
    const at = queue.indexOf(s)
    if (at !== -1) queue.splice(at, 1)
  }
  if (front) queue.unshift(...fresh)
  else queue.push(...fresh)
  pump()
}
