// True on phones — narrow (≤860px), or short (≤500px tall) in landscape —
// where the portfolio becomes one vertical scroll with a sticky column of sticker tabs instead of the
// wheel-driven rail + preview. Tracks rotation and window resizes.

import { useEffect, useState } from 'react'

export const NARROW_QUERY = '(max-width: 860px), (max-height: 500px)'

export function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(NARROW_QUERY).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY)
    const onChange = () => setNarrow(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return narrow
}
