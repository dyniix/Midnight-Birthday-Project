import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CHAPTER_META, PHASES, birthday, type Phase } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { goToPhase, nextPhase, prevPhase } from '../lib/nav'
import { ArrowLeft, ArrowRight, Heart, VolumeOff, VolumeOn } from './Icons'

/* ─────────────────────────────  TOP BAR  ───────────────────────────── */

export function TopBar() {
  const soundOn = useBirthday((s) => s.soundOn)
  const setSound = useBirthday((s) => s.setSound)
  const phase = useBirthday((s) => s.phase)
  const meta = CHAPTER_META[phase]

  const toggleSound = () => {
    const next = !soundOn
    setSound(next)
    audio.setEnabled(next)
    if (next) audio.tap()
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-1.5 px-3.5 pt-[max(0.85rem,env(safe-area-inset-top))] sm:gap-3 sm:px-6"
    >
      <div className="pointer-events-auto flex min-w-0 items-center gap-2 sm:gap-2.5">
        <span className="glass chrome-glass grid h-9 w-9 shrink-0 place-items-center rounded-full text-rose shadow-[0_8px_20px_-8px_rgba(0,0,0,0.7)] sm:h-10 sm:w-10">
          <Heart className="h-[14px] w-[14px] sm:h-[15px] sm:w-[15px]" />
        </span>
        <span className="flex min-w-0 flex-col whitespace-nowrap leading-tight">
          <span className="font-display text-[0.84rem] italic text-cream/95 sm:text-[0.95rem]">A Midnight Wish</span>
          <span className="text-[0.5rem] font-bold uppercase tracking-[0.2em] text-cream/50 sm:text-[0.56rem] sm:tracking-[0.24em]">
            for {birthday.name}
          </span>
        </span>
      </div>

      <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span className="meta-pill chrome-glass whitespace-nowrap px-3 sm:px-3.5">
          <span className="font-bold text-gold">{meta.index}</span>
          <span className="text-cream/35">/</span>
          <span>{String(PHASES.length).padStart(2, '0')}</span>
          <span className="mx-0.5 hidden h-3 w-px bg-cream/20 sm:inline-block" />
          <span className="hidden sm:inline">{meta.short}</span>
        </span>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
          aria-pressed={soundOn}
          title={soundOn ? 'Sound on' : 'Sound off'}
          className="icon-btn chrome-glass relative"
        >
          {soundOn ? <VolumeOn className="h-[18px] w-[18px]" /> : <VolumeOff className="h-[18px] w-[18px]" />}
          {soundOn && (
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-rose shadow-[0_0_8px_2px_rgba(255,143,184,0.75)]" />
          )}
        </button>
      </div>
    </motion.header>
  )
}

/* ─────────────────────────────  BOTTOM NAV  ───────────────────────────── */

export function BottomNav() {
  const phase = useBirthday((s) => s.phase)
  const idx = PHASES.indexOf(phase)
  const meta = CHAPTER_META[phase]
  const isFirst = idx === 0
  const isLast = idx === PHASES.length - 1

  const jump = (p: Phase) => {
    audio.tap()
    goToPhase(p)
  }

  return (
    <motion.nav
      aria-label="Chapters"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))]"
    >
      <div className="glass-strong flex items-center gap-1 rounded-full p-1.5 shadow-[0_18px_44px_-14px_rgba(0,0,0,0.8)]">
        <button
          type="button"
          onClick={() => {
            audio.tap()
            prevPhase()
          }}
          disabled={isFirst}
          aria-label="Previous chapter"
          className="icon-btn icon-btn-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex min-w-[142px] flex-col items-center gap-1.5 px-1.5 sm:min-w-[188px]">
          <span className="whitespace-nowrap text-[0.56rem] font-bold uppercase tracking-[0.22em] text-cream/65">
            <span className="text-gold">{meta.index}</span>
            <span className="mx-1 text-cream/35">·</span>
            {meta.short}
          </span>
          <div className="flex items-center gap-[3px]">
            {PHASES.map((p, i) => {
              const active = i === idx
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => jump(p)}
                  aria-label={`Go to ${CHAPTER_META[p].short}`}
                  aria-current={active ? 'step' : undefined}
                  className="group grid h-4 place-items-center px-[1px]"
                >
                  <span
                    className={`block h-[5px] rounded-full transition-all duration-300 ${
                      active
                        ? 'w-5 bg-gradient-to-r from-gold to-rose shadow-[0_0_8px_rgba(255,160,180,0.75)]'
                        : i < idx
                          ? 'w-[5px] bg-cream/55 group-hover:bg-cream'
                          : 'w-[5px] bg-cream/25 group-hover:bg-cream/55'
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audio.tap()
            nextPhase()
          }}
          disabled={isLast}
          aria-label="Next chapter"
          className="icon-btn icon-btn-sm"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.nav>
  )
}

/* ─────────────────────────────  TOAST  ───────────────────────────── */

export function Toast() {
  const toast = useBirthday((s) => s.toast)
  const raised = useBirthday((s) => s.phase === 'lanterns')
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-5 ${
        raised
          ? 'bottom-[calc(11.3rem+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(5.7rem+env(safe-area-inset-bottom))]'
      }`}
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong max-w-[min(92vw,430px)] rounded-2xl px-5 py-3 text-center text-[0.82rem] font-semibold leading-snug text-cream shadow-[0_18px_44px_-14px_rgba(0,0,0,0.85)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─────────────────────────────  SHOOTING STARS  ───────────────────────────── */

const SHOOTERS: Array<{ top: string; left: string; delay: string; dur: string }> = [
  { top: '7%', left: '80%', delay: '1.5s', dur: '7.5s' },
  { top: '15%', left: '55%', delay: '9s', dur: '9s' },
  { top: '4%', left: '42%', delay: '14s', dur: '8s' },
  { top: '27%', left: '90%', delay: '18s', dur: '7.5s' },
  { top: '11%', left: '70%', delay: '23s', dur: '10s' },
]

export function ShootingStars() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {SHOOTERS.map((s, i) => (
        <span
          key={i}
          className="shooting-star"
          style={
            {
              top: s.top,
              left: s.left,
              '--shoot-delay': s.delay,
              '--shoot-dur': s.dur,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
