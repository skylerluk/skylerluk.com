// Track C — the production rail. Owns src/components/rail/* only.
// C0: square logo tiles, active/hover/focus states, click selection.
// C1: wheel-driven scroll engine + keyboard nav via useRailScroll.
// Consumes shared state via usePortfolio(); never edits App.tsx / Layout / tokens.

import { useRef, type CSSProperties } from 'react'
import { usePortfolio } from '../../app/PortfolioProvider'
import { useRailScroll } from './useRailScroll'
import styles from './Rail.module.css'

// Stuck on by hand: alternating sides, slightly uneven angles.
const TILTS = [-4, 3, -2, 5, -3, 2, -5, 4]

export function Rail() {
  const { projects, activeIndex, setActiveIndex } = usePortfolio()

  // Refs the scroll engine uses to hold the active tile on the top line.
  const listRef = useRef<HTMLUListElement>(null)
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([])

  useRailScroll({ listRef, tileRefs })

  return (
    <nav aria-label="Projects" className={styles.nav}>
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
                onClick={() => setActiveIndex(i)}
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
