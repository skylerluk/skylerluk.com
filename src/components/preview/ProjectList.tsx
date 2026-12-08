// Phone layout (≤860px wide or ≤500px tall): every project is its own section in one vertical
// scroll — prints, then caption, then index card. An IntersectionObserver keeps
// the active project (and so the sticky sticker tabs and the URL hash) in step
// with the scroll; tapping a tab scrolls to its section via scrollToProject.

import { useEffect, useState } from 'react'
import { usePortfolio } from '../../app/PortfolioProvider'
import { ProjectBody } from './Preview'
import { useHashSync } from './usePreviewSync'
import { isScrollLocked, scrollToProject } from './scrollToProject'
import styles from './Preview.module.css'

function idFromHash(): string {
  return decodeURIComponent(window.location.hash.replace(/^#/, '')).trim()
}

export function ProjectList() {
  const { projects, activeIndex, setActiveIndex } = usePortfolio()
  // Read the deep link during the first render: useHashSync's mount effects
  // rewrite the hash once (to the then-active project) before ours run.
  const [deepLink] = useState(idFromHash)
  useHashSync({ projects, activeIndex, setActiveIndex })

  useEffect(() => {
    // Deep link (#sailor): land on that section first, before observing, so the
    // sections above it can't claim the active slot on the way.
    // The sections above can still grow for a moment (fonts, late layout), so
    // keep the target aligned while the list resizes — until the reader
    // scrolls themselves, or 2.5s pass.
    const id = deepLink
    let settle: ResizeObserver | null = null
    const stopSettling = () => {
      settle?.disconnect()
      settle = null
    }
    if (projects.some((p) => p.id === id)) {
      scrollToProject(id, true)
      settle = new ResizeObserver(() => scrollToProject(id, true))
      settle.observe(document.getElementById('portfolio') ?? document.body)
      window.setTimeout(stopSettling, 2500)
    }
    const userScroll = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    for (const t of userScroll)
      window.addEventListener(t, stopSettling, { once: true, passive: true })

    // Back/forward or an edited hash: go to that section too.
    const onHashChange = () => {
      const next = idFromHash()
      if (projects.some((p) => p.id === next)) scrollToProject(next)
    }
    window.addEventListener('hashchange', onHashChange)

    // The active project is the one crossing a line ~40% down the screen.
    const io = new IntersectionObserver(
      (entries) => {
        if (isScrollLocked()) return
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const i = projects.findIndex((p) => p.id === e.target.id)
          if (i >= 0) setActiveIndex(i)
        }
      },
      { rootMargin: '-40% 0px -59% 0px' },
    )
    for (const p of projects) {
      const el = document.getElementById(p.id)
      if (el) io.observe(el)
    }
    return () => {
      stopSettling()
      for (const t of userScroll) window.removeEventListener(t, stopSettling)
      io.disconnect()
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [projects, setActiveIndex, deepLink])

  return (
    <div className={styles.list}>
      {projects.map((p) => (
        <section
          key={p.id}
          id={p.id}
          className={styles.listItem}
          aria-label={p.name}
        >
          <ProjectBody project={p} />
        </section>
      ))}
    </div>
  )
}
