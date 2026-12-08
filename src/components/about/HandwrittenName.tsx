// Skyler's handwritten name. Hover (or tap) and it is written out again: the
// real ink image is revealed through a "pen" that travels along the traced
// centre-lines of each stroke, in writing order (nameStrokes.ts, made by
// scripts/name-strokes.py). When the last stroke lands the mask comes off, so
// the resting state is exactly the original handwriting.

import { useEffect, useId, useState, type CSSProperties } from 'react'
import { nameSize, namePen, nameStrokes } from './nameStrokes'
import styles from './About.module.css'

const WRITE_MS = 1150 // pen-on-paper time for the whole name
const LIFT_MS = 14 // tiny pause between strokes, like lifting the pen

function strokeLength(d: string): number {
  const pts = d.match(/[\d.]+ [\d.]+/g)?.map((p) => p.split(' ').map(Number)) ?? []
  let len = 0
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  }
  return len
}

// Timing per stroke, worked out once: duration by length, delay cumulative.
const lengths = nameStrokes.map(strokeLength)
const total = lengths.reduce((a, b) => a + b, 0)
let at = 0
const timing = lengths.map((len) => {
  const dur = (len / total) * WRITE_MS
  const t = { delay: at, dur }
  at += dur + LIFT_MS
  return t
})
// When the mask comes off. A timer, not animationend: if animations get
// switched off mid-draw (reduced motion), the name must still come back.
const DONE_MS = at + 120

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function HandwrittenName({ name }: { name: string }) {
  const maskId = `name-pen-${useId().replace(/:/g, '')}`
  // `take` restarts the animation each time; null = resting, no mask.
  const [take, setTake] = useState<number | null>(null)
  useEffect(() => {
    if (take === null) return
    const t = window.setTimeout(() => setTake(null), DONE_MS)
    return () => window.clearTimeout(t)
  }, [take])
  const write = () => {
    if (take !== null || prefersReducedMotion()) return
    setTake(Date.now())
  }
  const { width, height } = nameSize
  return (
    <svg
      className={styles.nameImg}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={name}
      onMouseEnter={write}
      onClick={write}
    >
      {take !== null && (
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
            {nameStrokes.map((d, i) => (
              <path
                key={`${take}-${i}`}
                className={styles.nameStroke}
                d={d}
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth={namePen}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={
                  {
                    animationDelay: `${timing[i].delay}ms`,
                    animationDuration: `${timing[i].dur}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </mask>
        </defs>
      )}
      <image
        href="/assets/about/name-handwritten.webp"
        width={width}
        height={height}
        mask={take !== null ? `url(#${maskId})` : undefined}
      />
    </svg>
  )
}
