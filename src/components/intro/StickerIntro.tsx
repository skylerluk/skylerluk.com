import { useEffect, useRef, useState, type CSSProperties } from 'react'
import styles from './StickerIntro.module.css'
import { stickerBlurs } from './stickerBlurs'

// Each sticker starts in the centre pile (`pile`, px from centre) and hops out to
// its place in the collage. `desk` and `phone` are % of the stage (cqw / cqh)
// from its centre. Array order is stacking order: first = bottom of the pile.
// Group 3 (MacBook + photo) sits at the bottom and leaves last, group 1 on top
// leaves first, so each click uncovers more of the same, stationary message.
type Sticker = {
  file: string
  group: 1 | 2 | 3
  size: number // box in design px (see --u in the CSS)
  pile: [number, number, number] // x, y, turn
  desk: [number, number, number]
  phone: [number, number]
}

const stickers: Sticker[] = [
  // group 3 — bottom of the pile, framing the message left and right
  { file: 'macbook-left', group: 3, size: 270, pile: [-92, -4, -7], desk: [-35, 1, -6], phone: [-25, -18] },
  { file: 'photo-right', group: 3, size: 250, pile: [100, 8, 6], desk: [35, 1, 5], phone: [25, 19] },
  // group 2
  { file: 'pachinko', group: 2, size: 130, pile: [-175, -48, -14], desk: [-42, -31, -10], phone: [-33, -40] },
  { file: 'sapiens', group: 2, size: 130, pile: [178, 52, 12], desk: [19, 34, 9], phone: [8, 31] },
  { file: 'passport', group: 2, size: 125, pile: [-30, 82, 16], desk: [44, -29, 14], phone: [33, -40] },
  { file: 'singing', group: 2, size: 140, pile: [44, -72, -18], desk: [-3, -36, -12], phone: [0, -42] },
  { file: 'writing', group: 2, size: 145, pile: [-150, 74, 9], desk: [1, 37, -7], phone: [-24, 31] },
  // group 1 — top of the pile, first to leave
  { file: 'hiking', group: 1, size: 145, pile: [-58, -84, 22], desk: [18, -34, 10], phone: [-28, 42] },
  { file: 'dumbbell', group: 1, size: 165, pile: [-128, 30, -26], desk: [-38, 31, -14], phone: [4, 43] },
  { file: 'udon', group: 1, size: 150, pile: [64, 64, -9], desk: [-19, 34, 6], phone: [-26, 17] },
  { file: 'running', group: 1, size: 155, pile: [140, -46, -20], desk: [37, 32, -9], phone: [31, 42] },
  { file: 'frisbee', group: 1, size: 240, pile: [-10, -22, -5], desk: [-21, -33, -4], phone: [-12, -29] },
]

// Responsive images: phones get the 320 px files, bigger screens the 560 px
// ones. `sizes` mirrors the CSS box: on phones (<=640px) a sticker is
// size x 0.135vw x 1.35 (pile scale) wide; on desktop at most size x 1.4 px.
// index.html preloads with the same srcset/sizes (keep them in step).
const srcSet = (file: string) => `/assets/intro/${file}-320.webp 320w, /assets/intro/${file}.webp 560w`
const sizes = (size: number) => `(max-width: 640px) calc(${size} * 0.182vw), ${Math.round(size * 1.4)}px`

const HOP_MS = 620
const STAGGER_MS = 55
const lockFor = (group: number) =>
  HOP_MS + STAGGER_MS * (stickers.filter(s => s.group === group).length - 1) + 40

const prompts = ['click to get to know me', 'a little more…', 'one more']

export function StickerIntro({ onEnter, onReady }: { onEnter: () => void; onReady?: () => void }) {
  const [step, setStep] = useState(0)
  const [moving, setMoving] = useState(false)
  // The blurred previews cover the message from first paint, so it no longer
  // waits for the real stickers. `ready` (all stickers in, or a 2.5 s safety
  // net) only tells the app it can start warming the portfolio.
  const [loaded, setLoaded] = useState(0)
  const [sharp, setSharp] = useState<Set<string>>(() => new Set())
  const [timedOut, setTimedOut] = useState(false)
  const ready = loaded >= stickers.length || timedOut
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const enter = useRef<HTMLAnchorElement>(null)
  const done = step === 3 && !moving

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (ready) onReady?.()
  }, [ready, onReady])
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 2500)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (done) enter.current?.focus({ preventScroll: true })
  }, [done])

  // One stage per click. While a group is hopping, clicks are ignored, so even
  // frantic clicking can never skip a stage.
  function advance() {
    if (moving || step >= 3) return
    const next = step + 1
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setMoving(true)
    setStep(next)
    timer.current = setTimeout(() => setMoving(false), reduced ? 120 : lockFor(next))
  }

  const order: Record<number, number> = {}
  return (
    <main className={styles.intro} data-step={step}>
      <div className={styles.stage}>
        <div className={styles.message}>
          <h1>
            a human is so much
            <br /> more than words
          </h1>
          <a
            ref={enter}
            href="#portfolio"
            tabIndex={done ? 0 : -1}
            aria-hidden={!done}
            className={styles.enter}
            onClick={event => {
              event.preventDefault()
              onEnter()
            }}
          >
            enter site
          </a>
        </div>
        <div className={styles.stickers} aria-hidden="true">
          {stickers.map((s, index) => {
            const out = step >= s.group
            const nth = (order[s.group] = (order[s.group] ?? -1) + 1)
            const css = {
              '--ppx': s.pile[0],
              '--ppy': s.pile[1],
              '--pt': `${s.pile[2]}deg`,
              '--dx': s.desk[0],
              '--dy': s.desk[1],
              '--t': `${s.desk[2]}deg`,
              '--mx': s.phone[0],
              '--my': s.phone[1],
              '--size': s.size,
              '--blur': `url(${stickerBlurs[s.file]})`,
              '--delay': `${nth * STAGGER_MS}ms`,
              zIndex: index + 1,
            } as CSSProperties
            return (
              <img
                key={s.file}
                src={`/assets/intro/${s.file}.webp`}
                srcSet={srcSet(s.file)}
                sizes={sizes(s.size)}
                alt=""
                draggable={false}
                decoding="async"
                // A tiny blurred preview shows at once and is dropped when the
                // real sticker lands, so the pile is there at first paint.
                data-loaded={sharp.has(s.file) || undefined}
                onLoad={() => {
                  setSharp(prev => new Set(prev).add(s.file))
                  setLoaded(n => n + 1)
                }}
                onError={() => setLoaded(n => n + 1)}
                className={`${styles.sticker} ${out ? styles.out : ''}`}
                style={css}
              />
            )
          })}
        </div>
        {step < 3 && (
          <button
            type="button"
            className={styles.reveal}
            onClick={advance}
            aria-disabled={moving}
            aria-label={`Move the stickers aside, ${step + 1} of 3`}
          />
        )}
      </div>
      <p className={styles.prompt} aria-live="polite">
        {step < 3 && (
          <>
            <span>{prompts[step]}</span>
            <span className={styles.count}>{step} / 3</span>
          </>
        )}
      </p>
    </main>
  )
}
