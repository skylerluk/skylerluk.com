// Track C — the production rail. Owns src/components/rail/* only.
// C0: square logo tiles, active/hover/focus states, click selection.
// C1: wheel-driven scroll engine + keyboard nav via useRailScroll.
// Consumes shared state via usePortfolio(); never edits App.tsx / Layout / tokens.

import { useEffect, useRef, type CSSProperties } from 'react'
import { usePortfolio } from '../../app/PortfolioProvider'
import { useRailScroll } from './useRailScroll'
import { scrollToProject } from '../preview'
import styles from './Rail.module.css'

// Stuck on by hand: alternating sides, slightly uneven angles.
const TILTS = [-4, 3, -2, 5, -3, 2, -5, 4]

/**
 * `tabs`: the phone layout. The rail is a slim sticky column of small sticker
 * tabs down the left edge; the page itself scrolls, tapping a tab scrolls to
 * that project, and the wheel engine is off.
 */
export function Rail({ tabs = false }: { tabs?: boolean }) {
  const { projects, activeIndex, setActiveIndex } = usePortfolio()

  // Refs the scroll engine uses to hold the active tile on the top line.
  const listRef = useRef<HTMLUListElement>(null)
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([])

  useRailScroll({ listRef, tileRefs, enabled: !tabs })

  // Tabs: if the column is taller than the screen (landscape phones), keep the
  // active tab in view within it — without moving the page.
  useEffect(() => {
    if (!tabs) return
    const list = listRef.current
    const tile = tileRefs.current[activeIndex]
    if (!list || !tile) return
    const lr = list.getBoundingClientRect()
    const tr = tile.getBoundingClientRect()
    const target =
      list.scrollTop + (tr.top - lr.top) - (list.clientHeight - tr.height) / 2
    list.scrollTo({ top: Math.max(0, target), behavior: 'smooth' })
  }, [tabs, activeIndex])

  return (
    <nav
      aria-label="Projects"
      className={`${styles.nav} ${tabs ? styles.tabs : ''}`}
    >
      <ul ref={listRef} className={styles.rail}>
        {projects.map((project, i) => {
          const active = i === activeIndex
          // Monogram fallback until Track E supplies real square logos.
          const monogram = project.name.charAt(0).toUpperCase()
          return (
            <li key={project.id}>
              <button
                type="button"
                ref={(el) => {
                  tileRefs.current[i] = el
                }}
                data-index={i}
                className={`${styles.tile} ${active ? styles.active : ''}`}
                style={{ '--tilt': `${TILTS[i % TILTS.length]}deg` } as CSSProperties}
                aria-label={`${project.index} ${project.name}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  setActiveIndex(i)
                  if (tabs) scrollToProject(project.id)
                }}
              >
                {project.logo ? (
                  // Decorative — the button's aria-label carries the name.
                  <img
                    className={`${styles.logo} ${
                      project.logoContain ? styles.logoContain : ''
                    }`}
                    src={project.logo}
                    alt=""
                    width={54}
                    height={54}
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span className={styles.monogram} aria-hidden="true">
                    {monogram}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
