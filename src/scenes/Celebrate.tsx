import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { TOTAL_BALLOONS, birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { ChapterHead } from '../components/ChapterHead'
import { ArrowRight } from '../components/Icons'

/** shown once per visit so the balloon tutorial doesn't repeat while hopping between chapters */
let celebrateTipSeen = false

/** Chapter 3 — 8 glossy 3D balloons float above; a counter + CTA panel sits below. */
export function Celebrate() {
  const popped = useBirthday((s) => s.balloonsPopped)
  const allPopped = useBirthday((s) => s.allBalloonsPopped)
  const chapters = birthday.chapters
  const celebrate = birthday.celebrate
  const [showTip, setShowTip] = useState(() => !celebrateTipSeen)

  const dismissTip = () => {
    celebrateTipSeen = true
    audio.tap()
    setShowTip(false)
  }

  useEffect(() => {
    if (!showTip) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        celebrateTipSeen = true
        setShowTip(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showTip])

  const progressLine =
    popped === 0
      ? 'Tap the balloons to pop them 👆'
      : popped < TOTAL_BALLOONS - 1
        ? 'Nice! Keep popping the rest 🎈'
        : 'Just one more balloon... 😏'

  return (
    <SceneShell>
      <div className="flex h-full flex-col items-center justify-between pt-[calc(4.3rem+env(safe-area-inset-top))]">
        <ChapterHead index="03" title={chapters.celebrate.title} sub={chapters.celebrate.sub} compact />

        <div className="flex w-full justify-center px-5 pb-[calc(5.2rem+env(safe-area-inset-bottom))]">
          <div className="glass-strong pointer-events-auto w-full max-w-[400px] rounded-[2rem] px-6 py-4 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
            <AnimatePresence mode="wait" initial={false}>
              {allPopped ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="font-hand text-[1.5rem] leading-tight text-champagne">
                    All balloons popped! Ab memories ki baari hai 💞
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      audio.tap()
                      goToPhase('memories')
                    }}
                    className="btn-primary btn-sm mt-3.5 px-6"
                  >
                    Next up — Memories
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div key="progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -8 }}>
                  <div className="flex items-center gap-3">
                    <span className="text-[1.35rem] leading-none" aria-hidden="true">
                      🎈
                    </span>
                    <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
                      {Array.from({ length: TOTAL_BALLOONS }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                            i < popped
                              ? 'bg-gradient-to-r from-gold to-rose shadow-[0_0_10px_rgba(255,170,190,0.65)]'
                              : 'bg-cream/15'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="min-w-[3.2rem] text-right font-display text-lg italic leading-none text-cream">
                      <span className="text-gold">{popped}</span>
                      <span className="text-cream/45"> / {TOTAL_BALLOONS}</span>
                    </span>
                  </div>
                  <motion.p
                    key={progressLine}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2.5 text-[0.82rem] font-semibold text-cream/70"
                  >
                    {progressLine}
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* balloon tutorial pop-up */}
      <AnimatePresence>
        {showTip && (
          <motion.div
            key="celebrate-tutorial"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="How to pop the balloons"
            className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center px-5 py-6"
          >
            <div
              className="absolute inset-0 bg-[#06030c]/70 backdrop-blur-sm"
              onClick={dismissTip}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="glass-strong pointer-events-auto relative z-[1] w-full max-w-[350px] rounded-[2rem] px-6 pb-5 pt-6 text-center shadow-[0_34px_90px_-26px_rgba(0,0,0,0.92)]"
            >
              <div className="relative mx-auto mb-3 flex h-[104px] w-[104px] items-center justify-center" aria-hidden="true">
                <span className="pulse-ring absolute inset-0 rounded-full border border-rose/55" />
                <span className="tut-breathe absolute inset-2.5 grid place-items-center rounded-full border border-gold/35 bg-[radial-gradient(circle_at_34%_28%,rgba(255,224,190,0.28),rgba(226,85,138,0.16)_55%,rgba(21,11,36,0.25))] text-[2.5rem] shadow-[0_0_34px_rgba(255,180,150,0.3)]">
                  🎈
                </span>
                <span className="tut-tap absolute -bottom-1 -right-1 text-[1.55rem] drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">👆</span>
              </div>
              <p className="font-hand text-[1.75rem] leading-[1.1] text-champagne">{celebrate.tutorialTitle}</p>
              <p className="mx-auto mt-2 max-w-[17rem] text-[0.82rem] leading-[1.6] text-cream/75">{celebrate.tutorialBody}</p>
              <button
                type="button"
                autoFocus
                onClick={dismissTip}
                className="btn-primary pointer-events-auto mt-4 px-6"
              >
                {celebrate.tutorialGotIt}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneShell>
  )
}
