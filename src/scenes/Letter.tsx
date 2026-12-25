import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { ChapterHead } from '../components/ChapterHead'
import { ArrowLeft, ArrowRight, Heart } from '../components/Icons'

const GRAIN_LINES =
  'repeating-linear-gradient(180deg, transparent 0px, transparent 27px, rgba(110, 76, 48, 0.07) 27px, rgba(110, 76, 48, 0.07) 28px)'

/** Chapter 6 — wax-sealed envelope; breaking the seal opens the letter. */
export function Letter() {
  const opened = useBirthday((s) => s.letterOpen)
  const openLetter = useBirthday((s) => s.openLetter)
  const closeLetter = useBirthday((s) => s.closeLetter)
  const chapters = birthday.chapters
  const letter = birthday.letter

  const breakSeal = () => {
    if (opened) return
    audio.seal()
    openLetter()
    window.setTimeout(() => audio.paper(), 500)
    window.setTimeout(() => audio.chime(), 880)
  }

  return (
    <SceneShell>
      {/* ── closed state: the envelope ── */}
      <div className="flex h-full flex-col items-center pt-[calc(4.3rem+env(safe-area-inset-top))]">
        <motion.div
          animate={opened ? { opacity: 0, y: 30, scale: 0.94 } : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: opened ? 0.4 : 0, ease: [0.22, 1, 0.36, 1] }}
          className={`flex w-full flex-1 flex-col items-center ${opened ? 'pointer-events-none' : ''}`}
          aria-hidden={opened}
        >
          <ChapterHead index="06" title={chapters.letter.title} sub={chapters.letter.sub} />

          <div className="relative flex w-full flex-1 flex-col items-center justify-center px-6 pb-[calc(5.8rem+env(safe-area-inset-bottom))]">
            <div className="envelope-stage relative w-[min(86vw,470px)]">
              {/* soft glow underneath */}
              <div
                className="absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(190,74,96,0.4),transparent)] blur-2xl"
                aria-hidden="true"
              />

              <div className="relative aspect-[1.55/1] w-full">
                <div className="envelope-body absolute inset-0 overflow-hidden rounded-[14px]">
                  {/* inside lining visible as the flap lifts */}
                  <div className="absolute inset-0 bg-[linear-gradient(170deg,#5b1d33,#2c0d1c)]" />
                  {/* the letter peeking out */}
                  <motion.div
                    animate={opened ? { y: '-14%' } : { y: '6%' }}
                    transition={{ duration: 0.7, delay: opened ? 0.28 : 0, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-[7%] top-[10%] z-10 h-[86%] rounded-[4px] bg-[linear-gradient(180deg,#fffaf0,#f3e4cd)] shadow-[0_-6px_18px_rgba(0,0,0,0.35)]"
                    aria-hidden="true"
                  >
                    <div className="h-full w-full p-4 opacity-70" style={{ backgroundImage: GRAIN_LINES }} />
                  </motion.div>

                  {/* folded side + bottom pockets */}
                  <div className="envelope-pocket-left absolute inset-0 z-30" />
                  <div className="envelope-pocket-right absolute inset-0 z-30" />
                  <div className="envelope-pocket-bottom absolute inset-0 z-30" />

                  {/* the closing flap */}
                  <div className="envelope-flap absolute inset-x-0 top-0 z-40 h-[62%]" data-open={opened} />

                  {/* address written on the bottom flap */}
                  <span className="absolute inset-x-0 bottom-[7%] z-30 text-center font-hand text-[1.45rem] leading-none text-cocoa/70 sm:text-[1.7rem]">
                    To, {birthday.name} <span className="text-[#b02a50]">♡</span>
                  </span>
                </div>

                {/* wax seal */}
                <div className="absolute left-1/2 top-[61%] z-50 h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 sm:h-[82px] sm:w-[82px]">
                  {!opened && (
                    <span
                      className="pulse-ring pointer-events-none absolute -inset-2 rounded-full border-2 border-rose/55"
                      aria-hidden="true"
                    />
                  )}
                  <AnimatePresence mode="wait">
                    {!opened ? (
                      <motion.button
                        key="seal"
                        type="button"
                        onClick={breakSeal}
                        aria-label="Break the wax seal and open the letter"
                        exit={{ opacity: 0, transition: { duration: 0.06 } }}
                        className="wax-seal pointer-events-auto absolute inset-0 rounded-full"
                      >
                        <span className="font-script text-[1.95rem] leading-none text-[#ffe3ea] drop-shadow-[0_1px_2px_rgba(60,8,24,0.65)] sm:text-[2.25rem]">
                          {birthday.senderInitial}
                        </span>
                        <span className="mt-0.5 text-[0.44rem] font-bold uppercase tracking-[0.24em] text-[#ffd2dd]/85">
                          open me
                        </span>
                      </motion.button>
                    ) : (
                      <div key="cracked" className="absolute inset-0" aria-hidden="true">
                        {([-1, 1] as const).map((dir) => (
                          <motion.span
                            key={dir}
                            initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                            animate={{ x: dir * 54, y: 30, rotate: dir * 36, opacity: 0 }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            className="wax-seal absolute inset-0 rounded-full"
                            style={{ clipPath: dir < 0 ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)' } as CSSProperties}
                          >
                            <span className="font-script text-[1.95rem] leading-none text-[#ffe3ea] sm:text-[2.25rem]">
                              {birthday.senderInitial}
                            </span>
                          </motion.span>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <motion.p
              animate={{ opacity: opened ? 0 : [0.55, 1, 0.55] }}
              transition={opened ? { duration: 0.2 } : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="mt-9 flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.22em] text-cream/75"
            >
              <span className="h-px w-6 bg-cream/30" />
              Tap the wax seal
              <span className="h-px w-6 bg-cream/30" />
            </motion.p>
          </div>
        </motion.div>
      </div>

      {/* ── opened state: the letter sheet ── */}
      <AnimatePresence>
        {opened && (
          <motion.div
            key="sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            role="dialog"
            aria-modal="true"
            aria-label="Birthday letter"
            className="pointer-events-auto absolute inset-0 z-20 overflow-y-auto overflow-x-hidden no-scrollbar bg-[radial-gradient(900px_600px_at_50%_28%,rgba(10,5,18,0.9),rgba(6,3,12,0.98))]"
          >
            <div className="flex min-h-full flex-col items-center px-4 pb-[calc(3.2rem+env(safe-area-inset-bottom))] pt-[calc(1.05rem+env(safe-area-inset-top))] sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
                className="flex w-full max-w-[580px] items-center justify-between gap-3 px-0.5 pb-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    audio.paper()
                    closeLetter()
                  }}
                  className="btn-ghost btn-xs pointer-events-auto"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Envelope
                </button>
                <span className="font-hand text-[1.25rem] leading-none text-champagne/70">sirf tumhare liye…</span>
              </motion.div>

              <motion.article
                initial={{ opacity: 0, y: 110, scale: 0.9, rotate: -1.4 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                transition={{ duration: 0.9, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="paper relative w-full max-w-[580px] rounded-[3px] px-6 pb-8 pt-9 sm:px-11 sm:pb-10 sm:pt-11"
              >
                <span className="paper-edge" aria-hidden="true" />
                <span className="tape left-[20%] -top-3.5 h-7 w-24 -rotate-6" aria-hidden="true" />
                <span className="tape left-auto right-[14%] -top-3 h-6 w-16 rotate-6 opacity-75" aria-hidden="true" />

                <div className="relative">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <p className="font-script text-[2.1rem] leading-tight text-[#a02448] sm:text-[2.5rem]">
                      {letter.salutation.replace('{name}', birthday.name)}
                    </p>
                    <Heart className="h-5 w-5 shrink-0 text-[#c9456c]" />
                  </div>

                  <div className="space-y-3.5 font-display text-[0.98rem] leading-[1.85] text-cocoa/90 sm:text-[1.06rem]">
                    {letter.paragraphs.map((p, i) => (
                      <p
                        key={i}
                        className={
                          i === 0
                            ? 'first-letter:float-left first-letter:mr-2 first-letter:font-script first-letter:text-[2.9rem] first-letter:leading-[0.78] first-letter:text-[#a02448]'
                            : undefined
                        }
                      >
                        {p}
                      </p>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-col items-end">
                    <p className="font-display text-[0.95rem] italic text-cocoa/65">{letter.closing}</p>
                    <p className="mt-1 font-signature text-[2.15rem] font-semibold uppercase leading-none tracking-[0.05em] text-[#a02448] sm:text-[2.5rem]">
                      {letter.signature}
                    </p>
                  </div>

                  <div className="mt-7 flex items-start gap-2.5 border-t border-cocoa/15 pt-4">
                    <span className="mt-0.5 shrink-0 text-[#c9456c]" aria-hidden="true">
                      <Heart className="h-4 w-4" />
                    </span>
                    <p className="font-hand text-[1.28rem] leading-snug text-cocoa/80 sm:text-[1.4rem]">{letter.ps}</p>
                  </div>
                </div>
              </motion.article>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.05, duration: 0.6, ease: 'easeOut' }}
                onClick={() => {
                  audio.tap()
                  goToPhase('finale')
                }}
                className="btn-ghost pointer-events-auto mt-7"
              >
                See the finale
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneShell>
  )
}
