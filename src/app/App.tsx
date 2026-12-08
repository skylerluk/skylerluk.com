// Owned by Track A. Shows the sticker intro first, then the rail portfolio.
// B/C/D must NOT edit this file — they replace the internals of their own
// component folder only (see OVERVIEW §5).
//
// Speed: the intro is in the entry bundle; the portfolio (and its CSS) is a
// separate chunk, fetched in the background once the intro has painted, so the
// first screen never waits on it. A URL with a hash (#sailor, #portfolio…) is a
// deep link and goes straight to the portfolio.

import { lazy, Suspense, useEffect, useState } from 'react'
import { StickerIntro } from '../components/intro/StickerIntro'

const loadPortfolio = () => import('./Portfolio')
const Portfolio = lazy(loadPortfolio)
const warmPortfolio = () => void loadPortfolio()

function App() {
  const [entered, setEntered] = useState(() => window.location.hash.length > 1)
  const [fromIntro, setFromIntro] = useState(false)

  useEffect(() => {
    if (entered) return
    const syncHash = () => {
      if (window.location.hash.length > 1) setEntered(true)
    }
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [entered])

  function enterSite() {
    window.history.replaceState(null, '', '#portfolio')
    setFromIntro(true)
    setEntered(true)
  }

  // Warm the portfolio chunk once the sticker pile has loaded, so it never
  // competes with the first screen but is ready before anyone clicks through.
  if (!entered) return <StickerIntro onEnter={enterSite} onReady={warmPortfolio} />
  return (
    <Suspense fallback={null}>
      <Portfolio focusOnMount={fromIntro} />
    </Suspense>
  )
}

export default App
