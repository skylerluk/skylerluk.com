// The rail portfolio: provider + three zones. Loaded as its own chunk so the
// intro can paint without waiting for it (see App.tsx).

import { useEffect, useRef } from 'react'
import { PortfolioProvider } from './PortfolioProvider'
import { About, SiteMeta } from '../components/about'
import { Rail } from '../components/rail'
import { Preview } from '../components/preview'
import styles from './Layout.module.css'

export default function Portfolio({ focusOnMount = false }: { focusOnMount?: boolean }) {
  const shell = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focusOnMount) shell.current?.focus({ preventScroll: true })
  }, [focusOnMount])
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
