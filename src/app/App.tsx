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
// Once the intro's pile has loaded, the network is idle while the visitor
// clicks through: fetch the portfolio code, then queue every portfolio image
// at low priority so it is cached before anyone enters.
const warmPortfolio = () => {
  void loadPortfolio()
  void import('./warmAssets').then((m) => m.warmAssets(0))
}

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

  if (!entered) return <StickerIntro onEnter={enterSite} onReady={warmPortfolio} />
  return (
    <Suspense fallback={null}>
      <Portfolio focusOnMount={fromIntro} />
    </Suspense>
  )
}

export default App
