// Fade out and remove the hand-drawn loading spinner that index.html shows
// from the very first paint. Safe to call more than once.
export function hideBoot() {
  const el = document.getElementById('boot')
  if (!el || el.classList.contains('done')) return
  el.classList.add('done')
  window.setTimeout(() => el.remove(), 300)
}
