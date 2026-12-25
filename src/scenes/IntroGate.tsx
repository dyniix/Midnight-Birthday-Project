import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { SceneShell } from '../components/SceneShell'
import { ArrowRight, Heart, Sparkle } from '../components/Icons'

const fade = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' as const } },
}

const BURST = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 - Math.PI / 2 + (i % 2 ? 0.18 : -0.12)
  const dist = 74 + (i % 3) * 26
  return {
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist - 14,
    rot: (i % 2 ? 1 : -1) * (18 + i * 5),
    delay: (i % 4) * 0.015,
    glyph: i % 3 === 0 ? '✦' : i % 3 === 1 ? '♥' : '✧',
    tone: i % 3 === 0 ? 'text-gold' : i % 3 === 1 ? 'text-rose' : 'text-champagne',
    size: 11 + (i % 3) * 4,
  }
})

interface IntroGateProps {
  /** true once the loading curtain has lifted */
  booted: boolean
}

/** First screen: a floating 3D gift and one heart-winning "open your surprise" tap. */
export function IntroGate({ booted }: IntroGateProps) {
  const start = useBirthday((s) => s.start)
  const intro = birthday.intro
  const [opening, setOpening] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const handleStart = () => {
    if (opening) return
    setOpening(true)
    audio.start()
    audio.chime()
    audio.sparkle()
    timerRef.current = window.setTimeout(() => start(), 560)
  }

  return (
    <SceneShell>
      <div className="flex h-full flex-col items-center justify-end px-6 pb-[max(2.6rem,7.5vh)] text-center">
        <motion.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.16 } } }}
          initial="hidden"
          animate={booted ? 'show' : 'hidden'}
          className="flex w-full max-w-xl flex-col items-center"
        >
          <motion.span variants={fade} className="chip">
            <Sparkle className="h-3 w-3 text-gold" />
            {intro.label}
          </motion.span>

          <motion.h1
            variants={fade}
            className="mt-4 text-balance font-display text-[1.9rem] font-medium leading-tight text-cream text-shadow-soft tiny:mt-3 tiny:text-[1.7rem] sm:text-4xl"
          >
            {intro.titleTop}
          </motion.h1>

          <motion.p
            variants={fade}
            className="mt-1 font-script text-gradient title-glow text-[3.4rem] leading-[1.12] tiny:mt-0.5 tiny:text-[2.9rem] sm:text-6xl"
          >
            {intro.titleScript}
          </motion.p>

          <motion.p
            variants={fade}
            className="mt-3 max-w-md text-balance text-[0.92rem] leading-relaxed text-cream/70 tiny:mt-2 tiny:text-[0.84rem] tiny:leading-snug sm:text-base"
          >
            {intro.subtitle}
          </motion.p>

          <motion.div variants={fade} className="relative mt-7 tiny:mt-5">
            {/* pulsing halo rings behind the button */}
            {!opening && (
              <>
                <span className="pulse-ring pointer-events-none absolute inset-0 rounded-full border border-rose/55" aria-hidden="true" />
                <span
                  className="pulse-ring pointer-events-none absolute inset-0 rounded-full border border-gold/45"
                  style={{ animationDelay: '1.3s' }}
                  aria-hidden="true"
                />
              </>
            )}
            <button
              type="button"
              onClick={handleStart}
              aria-busy={opening}
              aria-disabled={opening}
              className={`btn-primary pointer-events-auto relative px-8 py-4 text-base transition-transform duration-300 ${
                opening ? 'scale-[1.045]' : ''
              }`}
            >
              {opening ? <Heart className="h-[18px] w-[18px]" /> : <Sparkle className="h-[17px] w-[17px]" />}
              {intro.cta}
              <ArrowRight className={`h-[18px] w-[18px] ${opening ? 'animate-pulse' : ''}`} />
            </button>

            {opening && (
              <span className="pointer-events-none absolute inset-0" aria-hidden="true">
                {BURST.map((b, i) => (
                  <span
                    key={i}
                    className={`spark-burst absolute left-1/2 top-1/2 font-bold ${b.tone}`}
                    style={
                      {
                        '--dx': `${b.dx}px`,
                        '--dy': `${b.dy}px`,
                        '--rot': `${b.rot}deg`,
                        '--delay': `${b.delay}s`,
                        fontSize: `${b.size}px`,
                        lineHeight: 1,
                      } as CSSProperties
                    }
                  >
                    {b.glyph}
                  </span>
                ))}
                <span className="click-ripple absolute left-1/2 top-1/2 h-16 w-16 rounded-full border-2 border-gold/70" />
              </span>
            )}
          </motion.div>

          <motion.p variants={fade} className="mt-4 text-xs font-medium tracking-wide text-cream/55 tiny:mt-3 tiny:text-[0.7rem]">
            {intro.hint}
          </motion.p>
        </motion.div>
      </div>
    </SceneShell>
  )
}
