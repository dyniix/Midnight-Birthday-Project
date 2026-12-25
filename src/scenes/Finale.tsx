import { useEffect } from 'react'
import { motion } from 'motion/react'
import { birthday } from '../config'
import { audio } from '../lib/audio'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { Heart, Sparkle, ArrowRight } from '../components/Icons'

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: 'easeOut' as const } },
}

/** Chapter 7 — fireworks, confetti and the big greeting; replay + extra fireworks now live on the ending page. */
export function Finale() {
  const finale = birthday.finale

  useEffect(() => {
    const t1 = window.setTimeout(() => audio.firework(), 700)
    const t2 = window.setTimeout(() => audio.firework(), 1650)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  return (
    <SceneShell interactive scroll>
      <div className="relative flex min-h-full flex-col items-center justify-center px-6 pb-[calc(6.4rem+env(safe-area-inset-bottom))] pt-[calc(5.6rem+env(safe-area-inset-top))] text-center short:pb-[calc(6rem+env(safe-area-inset-bottom))] short:pt-[calc(4.6rem+env(safe-area-inset-top))]">
        <motion.div
          variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.25 } } }}
          initial="hidden"
          animate="show"
          className="flex max-w-2xl flex-col items-center"
        >
          <motion.span variants={fade} className="chip">
            <Sparkle className="h-3 w-3 text-gold" />
            {finale.eyebrow}
          </motion.span>

          <motion.h1 variants={fade} className="mt-4 short:mt-3">
            <span className="block text-shadow-soft font-display text-[1.65rem] italic text-cream/90 short:text-[1.45rem] sm:text-3xl">
              {finale.titleTop}
            </span>
            <span className="mt-0.5 flex items-center justify-center gap-2 font-script text-gradient title-glow text-[4.7rem] leading-[1.08] short:text-[3.85rem] sm:text-8xl lg:text-[7.4rem]">
              {birthday.name}
            </span>
          </motion.h1>

          <motion.p
            variants={fade}
            className="mt-2 max-w-md text-balance font-display text-[1.05rem] italic leading-relaxed text-cream/85 text-shadow-soft short:mt-1.5 short:max-w-sm short:text-[0.95rem] short:leading-snug sm:text-xl"
          >
            “{finale.quote}”
          </motion.p>

          <motion.div variants={fade} className="mt-5 flex items-center gap-3 text-gold/75 short:mt-3" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/55 sm:w-16" />
            <Heart className="h-3.5 w-3.5" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/55 sm:w-16" />
          </motion.div>

          <motion.p variants={fade} className="mt-4 text-[0.8rem] font-medium tracking-wide text-cream/60 short:mt-2.5 short:text-[0.74rem]">
            {finale.footer}
          </motion.p>
          <motion.p
            variants={fade}
            className="mt-2 font-signature text-[1.6rem] font-semibold uppercase leading-none tracking-[0.05em] text-gradient short:mt-1.5 short:text-[1.42rem] sm:text-[1.85rem]"
          >
            — {birthday.sender}
          </motion.p>

          <motion.div variants={fade} className="mt-7 flex items-center justify-center short:mt-5">
            <button
              type="button"
              onClick={() => {
                audio.tap()
                goToPhase('voicenote')
              }}
              className="btn-primary pointer-events-auto px-7"
            >
              {finale.continue}
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </SceneShell>
  )
}
