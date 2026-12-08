// Scrolling the phone layout to a project's section — shared by the sticker
// tabs (Rail) and ProjectList (deep links, back/forward).

// While a tap-started smooth scroll is running, the sections it passes must not
// steal the active tab, so the observer ignores them until it has landed.
let lockUntil = 0

/** True while a tab tap or deep link is still scrolling the page. */
export function isScrollLocked(): boolean {
  return performance.now() < lockUntil
}

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scroll the page to a project's section (sticker tabs, deep links). */
export function scrollToProject(id: string, instant = false): void {
  const el = document.getElementById(id)
  if (!el) return
  lockUntil = performance.now() + (instant ? 100 : 900)
  const smooth = !instant && !reducedMotion()
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  // If the page shifted under a smooth scroll (a late font or image), finish
  // the last few pixels once it has landed.
  if (!smooth) return
  const t0 = performance.now()
  let last = NaN
  let still = 0
  const check = () => {
    const y = window.scrollY
    still = y === last ? still + 1 : 0
    last = y
    if (still < 3 && performance.now() - t0 < 2000) {
      requestAnimationFrame(check)
      return
    }
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    if (Math.abs(el.getBoundingClientRect().top - margin) > 4)
      el.scrollIntoView({ behavior: 'auto', block: 'start' })
  }
  requestAnimationFrame(check)
}
