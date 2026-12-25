import { motion } from 'motion/react'
import { birthday } from '../config'
import { audio } from '../lib/audio'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { ArrowRight, Sparkle } from '../components/Icons'

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
}

function daysSince(date: string | null): number | null {
  if (!date || date === 'lifetime') return null
  const t = new Date(`${date}T00:00:00`).getTime()
  if (Number.isNaN(t)) return null
  const d = Math.floor((Date.now() - t) / 86_400_000)
  return d >= 0 ? d : null
}

function ordinal(n: number | null): string | null {
  if (n === null) return null
  const rem100 = n % 100
  const suffix = rem100 >= 11 && rem100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'
  return `${n}${suffix} birthday`
}

/** Chapter 1 — glossy 3D heart with the main birthday greeting. */
export function Hero() {
  const forever = birthday.since === 'lifetime'
  const days = daysSince(birthday.since)
  const age = ordinal(birthday.age)
  const hero = birthday.hero

  return (
    <SceneShell>
      <div className="hero-copy flex h-full flex-col items-center justify-end px-6 pb-[calc(6.6rem+env(safe-area-inset-bottom))] text-center wide:items-start wide:justify-center wide:pb-16 wide:pl-[7vw] wide:pt-20 wide:text-left">
        <motion.div
          variants={{ show: { transition: { staggerChildren: 0.085, delayChildren: 0.3 } } }}
          initial="hidden"
          animate="show"
          className="flex w-full flex-col items-center wide:max-w-[44vw] wide:items-start"
        >
          <motion.span variants={fade} className="chip">
            <Sparkle className="h-3 w-3 text-gold" />
            {hero.eyebrow}
          </motion.span>

          <motion.h1 variants={fade} className="hero-title mt-4">
            <span className="hero-greet block font-display text-[1.4rem] italic text-cream/85 sm:text-2xl">Happy Birthday,</span>
            <span className="hero-name mt-0.5 block font-script text-gradient title-glow text-[4.7rem] leading-[1.08] sm:text-8xl wide:text-[6.4rem]">
              {birthday.name}
            </span>
          </motion.h1>

          <motion.p variants={fade} className="hero-line mt-2 max-w-[20rem] text-balance text-[0.95rem] font-medium leading-relaxed text-cream/85 sm:text-lg wide:max-w-md">
            {hero.line}
          </motion.p>
          <motion.p variants={fade} className="mt-2 hidden max-w-md text-[0.95rem] leading-relaxed text-cream/60 wide:block">
            {hero.sub}
          </motion.p>

          <motion.div variants={fade} className="hero-pills mt-5 flex flex-wrap items-center justify-center gap-2 wide:justify-start">
            {age && (
              <span className="meta-pill">
                <span aria-hidden="true">🎂</span> {age}
              </span>
            )}
            {forever ? (
              <span className="meta-pill">
                <span aria-hidden="true">💞</span> {hero.foreverLabel}
              </span>
            ) : (
              days !== null && (
                <span className="meta-pill">
                  <span aria-hidden="true">💞</span> {days.toLocaleString('en-IN')} days together
                </span>
              )
            )}
          </motion.div>

          <motion.div variants={fade} className="hero-cta mt-6">
            <button
              type="button"
              onClick={() => {
                audio.tap()
                goToPhase('wish')
              }}
              className="btn-primary pointer-events-auto px-7"
            >
              Make a wish
              <ArrowRight className="h-[18px] w-[18px]" />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </SceneShell>
  )
}
