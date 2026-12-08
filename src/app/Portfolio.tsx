// The rail portfolio: provider + three zones. Loaded as its own chunk so the
// intro can paint without waiting for it (see App.tsx).

import { useEffect, useRef } from 'react'
import { PortfolioProvider } from './PortfolioProvider'
import { About, SiteMeta } from '../components/about'
import { Rail } from '../components/rail'
import { Preview, ProjectList } from '../components/preview'
import { useNarrow } from './useNarrow'
import { hashIndex, warmAssets } from './warmAssets'
import { hideBoot } from '../lib/boot'
import styles from './Layout.module.css'

export default function Portfolio({ focusOnMount = false }: { focusOnMount?: boolean }) {
  const shell = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focusOnMount) shell.current?.focus({ preventScroll: true })
  }, [focusOnMount])
  // Start fetching every image right away, beginning with the project in the
  // URL (a deep link skips the intro, so nothing was warmed yet).
  useEffect(() => {
    hideBoot() // a deep link skips the intro: the portfolio is what was loading
    warmAssets(hashIndex(), { front: true })
  }, [])
  // Phones (≤860px wide, or ≤500px tall in landscape): one vertical scroll — About, then every project as its
  // own section — beside a sticky column of sticker tabs. Wider: the
  // wheel-driven rail + single preview.
  const narrow = useNarrow()
  if (narrow) {
    return (
      <PortfolioProvider>
        <div
          ref={shell}
          id="portfolio"
          tabIndex={-1}
          className={styles.narrowShell}
        >
          <aside className={styles.tabs}>
            <Rail tabs />
          </aside>
          <main className={styles.narrowMain}>
            <section className={styles.about}>
              <About />
            </section>
            <ProjectList />
            <footer className={styles.footer}>
              <SiteMeta />
            </footer>
          </main>
        </div>
      </PortfolioProvider>
    )
  }
  return (
    <PortfolioProvider>
      <div ref={shell} id="portfolio" tabIndex={-1} className={styles.shell}>
        <section className={styles.about}>
          <About />
        </section>
        <aside className={styles.rail}>
          <Rail />
        </aside>
        <section className={styles.preview}>
          <Preview />
        </section>
        {/* Meta/footer slot — content provided by Track B's <SiteMeta/> (B2). */}
        <footer className={styles.footer}>
          <SiteMeta />
        </footer>
      </div>
    </PortfolioProvider>
  )
}
