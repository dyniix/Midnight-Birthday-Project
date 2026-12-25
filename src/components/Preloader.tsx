import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { birthday } from '../config'
import { isPhoneDevice } from '../lib/device'
import { Heart, Sparkle } from './Icons'

const RING_R = 56
const RING_C = 2 * Math.PI * RING_R

/** Deterministic little star field for the loading night sky. */
const STARS = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  size: i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1.4,
  dur: `${2.4 + ((i * 13) % 30) / 10}s`,
  delay: `${-((i * 7) % 30) / 10}s`,
  bright: i % 5 === 0,
}))

interface PreloaderProps {
  /** called once the stars are ready — the curtain then lifts to reveal the landing */
  onDone: () => void
  /** called shortly before the curtain lifts so the 3D scene can warm up behind it */
  onWarm?: () => void
}

/**
 * Loading-screen curtain shown for a few slow, cinematic seconds on first open.
 * A glowing ring fills around a heart, little lines cross-fade, then it
 * dissolves into the landing page (which has already rendered behind it).
 */
export function Preloader({ onDone, onWarm }: PreloaderProps) {
  const loader = birthday.loader
  const reduced = useReducedMotion() ?? false
  const phone = isPhoneDevice()
  const ringId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [progress, setProgress] = useState(0)
  const [lineIdx, setLineIdx] = useState(0)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const onWarmRef = useRef(onWarm)
  onWarmRef.current = onWarm

  useEffect(() => {
    let alive = true
    let finished = false
    let warmed = false
    // slow, cinematic loading curtain (~4.6s + hold + exit ≈ 6s). Reduced motion gets a short version.
    const minDur = reduced ? 900 : 4600
    const start = performance.now()
    let ready = false

    const fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve()
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') resolve()
      else window.addEventListener('load', () => resolve(), { once: true })
    })
    // wait for fonts + load, but never hold the curtain longer than 3.6s
    // (reduced motion skips the long wait entirely)
    Promise.race([
      Promise.all([fonts, loaded]),
      new Promise((resolve) => window.setTimeout(resolve, reduced ? 450 : 3600)),
    ]).then(() => {
      ready = true
    })

    let lineTimer: number | null = null
    if (loader.lines.length > 1) {
      lineTimer = window.setInterval(() => {
        setLineIdx((i) => Math.min(loader.lines.length - 1, i + 1))
      }, minDur / loader.lines.length)
    }

    // interval (not rAF) so the ring keeps climbing even if frames stall while fonts/WebGL warm up
    let timer = 0
    const tick = () => {
      if (!alive) return
      const t = Math.min(1, (performance.now() - start) / minDur)
      // gentle ease so the ring visibly climbs the whole time instead of hitting 99% early
      const eased = 1 - Math.pow(1 - t, 1.65)
      const pct = Math.min(ready ? 100 : 99, Math.round(eased * 100))
      setProgress((prev) => (prev === pct ? prev : pct))

      /* start warming the WebGL scene behind the curtain ~1.5s before it lifts, so the first
         landing frame is already smooth instead of hitching while shaders compile */
      if (ready && !warmed && t >= 0.55) {
        warmed = true
        onWarmRef.current?.()
      }

      if (t >= 1 && ready && !finished) {
        finished = true
        window.clearInterval(timer)
        if (lineTimer !== null) window.clearInterval(lineTimer)
        setProgress(100)
        window.setTimeout(() => {
          if (alive) onDoneRef.current()
        }, reduced ? 80 : 600)
      }
    }
    tick()
    timer = window.setInterval(tick, 50)

    return () => {
      alive = false
      window.clearInterval(timer)
      if (lineTimer !== null) window.clearInterval(lineTimer)
    }
  }, [loader.lines.length, reduced])

  const dashOffset = RING_C * (1 - progress / 100)

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={loader.label}
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.045,
        /* a full-screen blur pass is expensive on phones — the fade alone is already soft */
        ...(phone || reduced ? {} : { filter: 'blur(12px)' }),
        transition: { duration: reduced ? 0.25 : 0.8, ease: [0.22, 1, 0.36, 1] },
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#07040d] px-6"
    >
      {/* midnight wash */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_640px_at_50%_36%,rgba(78,42,126,0.72),rgba(25,13,44,0.94)_52%,#07040d_100%)]"
        aria-hidden="true"
      />
      <div
        className="preloader-glow pointer-events-none absolute left-1/2 top-[38%] h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,143,184,0.3),transparent)] blur-2xl"
        aria-hidden="true"
      />

      {/* twinkling stars */}
      <div className="preloader-stars pointer-events-none absolute inset-0" aria-hidden="true">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-champagne"
            style={
              {
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                opacity: s.bright ? 0.9 : 0.5,
                boxShadow: s.bright ? '0 0 8px 2px rgba(255,217,160,0.55)' : undefined,
                '--dur': s.dur,
                '--delay': s.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative grid h-[148px] w-[148px] place-items-center">
          <span className="pulse-ring pointer-events-none absolute inset-3 rounded-full border border-rose/35" aria-hidden="true" />
          <span
            className="pulse-ring pointer-events-none absolute inset-3 rounded-full border border-gold/25"
            style={{ animationDelay: '1.2s' }}
            aria-hidden="true"
          />

          <svg viewBox="0 0 136 136" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id={`${ringId}ring`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffe9c9" />
                <stop offset="0.5" stopColor="#ffd9a0" />
                <stop offset="1" stopColor="#ff8fb8" />
              </linearGradient>
            </defs>
            <circle cx="68" cy="68" r={RING_R} fill="rgba(255,246,234,0.035)" stroke="rgba(255,246,234,0.12)" strokeWidth="2.5" />
            <circle
              cx="68"
              cy="68"
              r={RING_R}
              fill="none"
              stroke={`url(#${ringId}ring)`}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={dashOffset}
              style={{ transition: reduced ? 'none' : 'stroke-dashoffset 0.16s linear' }}
            />
          </svg>

          <div className="relative grid h-[96px] w-[96px] place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,rgba(255,220,190,0.22),rgba(122,44,88,0.4)_55%,rgba(40,16,52,0.85)_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_18px_40px_-14px_rgba(0,0,0,0.8)]">
            <Sparkle className="absolute right-[18px] top-[16px] h-3 w-3 text-gold/90" />
            <Heart className="h-8 w-8 text-rose drop-shadow-[0_0_12px_rgba(255,143,184,0.65)]" />
          </div>
        </div>

        <p className="mt-5 font-script text-gradient title-glow text-[2.65rem] leading-[1.05]">{loader.title}</p>
        <p className="mt-1.5 text-[0.6rem] font-bold uppercase tracking-[0.32em] text-cream/45">{loader.label}</p>

        {/* in-flow + reserved min-height so a two-line status never covers the % below */}
        <div className="mt-4 flex min-h-[3.6rem] w-full items-start justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={lineIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="text-balance font-hand text-[1.32rem] leading-[1.25] text-champagne/90 sm:text-[1.4rem]"
            >
              {loader.lines[lineIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-2 flex items-center gap-3 text-[0.66rem] font-bold tracking-[0.22em] text-gold/75">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold/50" />
          <span className="tabular-nums">{String(progress).padStart(2, '0')}%</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold/50" />
        </div>
      </div>
    </motion.div>
  )
}
