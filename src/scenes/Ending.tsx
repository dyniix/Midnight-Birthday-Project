import type { CSSProperties } from 'react'
import { motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { ArrowLeft, Replay, Sparkle } from '../components/Icons'

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: 'easeOut' as const } },
}

const DRIFTS: Array<{ left: string; top: string; glyph: string; size: string; dur: string; delay: string; tone: string }> = [
  { left: '14%', top: '22%', glyph: '✦', size: 'text-[14px]', dur: '7s', delay: '0s', tone: 'text-gold/70' },
  { left: '84%', top: '18%', glyph: '♥', size: 'text-[13px]', dur: '8s', delay: '-1.6s', tone: 'text-rose/60' },
  { left: '8%', top: '68%', glyph: '✧', size: 'text-[12px]', dur: '9s', delay: '-3s', tone: 'text-champagne/60' },
  { left: '90%', top: '62%', glyph: '✦', size: 'text-[15px]', dur: '8.5s', delay: '-2.2s', tone: 'text-gold/60' },
  { left: '20%', top: '46%', glyph: '♥', size: 'text-[10px]', dur: '10s', delay: '-4.4s', tone: 'text-rose/45' },
  { left: '78%', top: '40%', glyph: '✧', size: 'text-[11px]', dur: '7.6s', delay: '-0.8s', tone: 'text-champagne/50' },
]

/** Chapter 9 — the calm closing page; replay + extra fireworks live here. */
export function Ending() {
  const replay = useBirthday((s) => s.replay)
  const burstFireworks = useBirthday((s) => s.burstFireworks)
  const ending = birthday.ending

  const again = () => {
    audio.whoosh()
    replay()
  }

  const more = () => {
    audio.firework()
    audio.sparkle()
    burstFireworks()
  }

  const back = () => {
    audio.tap()
    goToPhase('voicenote')
  }

  return (
    <SceneShell interactive scroll>
      <div className="relative flex min-h-full flex-col items-center justify-center px-6 pb-[calc(6.8rem+env(safe-area-inset-bottom))] pt-[calc(5.8rem+env(safe-area-inset-top))] text-center short:pb-[calc(5.2rem+env(safe-area-inset-bottom))] short:pt-[calc(4.2rem+env(safe-area-inset-top))] tiny:pb-[calc(4.9rem+env(safe-area-inset-bottom))] tiny:pt-[calc(3.9rem+env(safe-area-inset-top))]">
        {/* gentle floating sparkles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {DRIFTS.map((d, i) => (
            <span
              key={i}
              className={`drift absolute ${d.tone} ${d.size}`}
              style={{ left: d.left, top: d.top, '--dur': d.dur, '--delay': d.delay } as CSSProperties}
            >
              {d.glyph}
            </span>
          ))}
        </div>

        <motion.div
          variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
          initial="hidden"
          animate="show"
          className="relative flex max-w-xl flex-col items-center"
        >
          <motion.span variants={fade} className="chip">
            <Sparkle className="h-3 w-3 text-gold" />
            {ending.eyebrow}
          </motion.span>

          <motion.h1 variants={fade} className="mt-4 short:mt-2.5">
            <span className="block text-shadow-soft font-display text-[1.7rem] italic text-cream/90 short:text-[1.4rem] tiny:text-[1.32rem] sm:text-3xl">
              {ending.titleTop}
            </span>
            <span className="mt-0.5 block font-script text-gradient title-glow text-[4.6rem] leading-[1.08] short:text-[3.5rem] tiny:text-[3.15rem] sm:text-8xl">
              {birthday.name}
            </span>
          </motion.h1>

          <motion.p
            variants={fade}
            className="mt-3 max-w-md text-balance text-[0.94rem] leading-relaxed text-cream/80 short:mt-2 short:text-[0.84rem] short:leading-[1.55] tiny:text-[0.8rem] sm:text-[1.02rem]"
          >
            {ending.line}
          </motion.p>

          <motion.p
            variants={fade}
            className="mt-4 max-w-md text-balance font-hand text-[1.45rem] leading-snug text-champagne short:mt-2.5 short:text-[1.2rem] tiny:text-[1.1rem] sm:text-[1.65rem]"
          >
            {ending.note}
          </motion.p>

          <motion.div variants={fade} className="mt-6 flex flex-col items-center short:mt-4">
            <p className="font-display text-[0.9rem] italic text-cream/55 short:text-[0.8rem]">{ending.signoff}</p>
            <p className="mt-1.5 font-signature text-[2.35rem] font-semibold uppercase leading-none tracking-[0.05em] text-gradient short:mt-1 short:text-[1.95rem] tiny:text-[1.75rem] sm:text-[2.7rem]">
              {birthday.sender}
            </p>
          </motion.div>

          <motion.div variants={fade} className="ending-actions mt-7 flex flex-col items-center gap-2.5 short:mt-4 short:gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button type="button" onClick={again} className="btn-primary pointer-events-auto px-5">
                <Replay className="h-[17px] w-[17px]" />
                {ending.replay}
              </button>
              <button
                type="button"
                onClick={more}
                className="btn-ghost pointer-events-auto border-gold/40 px-4 text-champagne"
              >
                <Sparkle className="h-4 w-4 text-gold" />
                {ending.moreFireworks}
              </button>
            </div>
            <button type="button" onClick={back} className="btn-ghost pointer-events-auto px-4 text-cream/80">
              <ArrowLeft className="h-4 w-4" />
              {ending.back}
            </button>
          </motion.div>
        </motion.div>
      </div>
    </SceneShell>
  )
}
