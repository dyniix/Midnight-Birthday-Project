import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { SceneShell } from '../components/SceneShell'
import { ChapterHead } from '../components/ChapterHead'
import { PolaroidArt } from '../components/PolaroidArt'

const TILTS = [-3.4, 2.6, -2, 3.2, -2.8, 2.2]
const LIFTS = [0, 14, 4, 10, 0, 12]

/** shown once per visit so the polaroid tutorial doesn't repeat while hopping between chapters */
let memoriesTipSeen = false

/** Chapter 4 — six tilted polaroids; tapping one opens the story behind it. */
export function Memories() {
  const setActivePolaroid = useBirthday((s) => s.setActivePolaroid)
  const chapters = birthday.chapters
  const photos = birthday.photos
  const copy = birthday.memories
  const [showTip, setShowTip] = useState(() => !memoriesTipSeen)

  const dismissTip = () => {
    memoriesTipSeen = true
    audio.tap()
    setShowTip(false)
  }

  useEffect(() => {
    if (!showTip) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        memoriesTipSeen = true
        setShowTip(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showTip])

  return (
    <SceneShell interactive scroll>
      <div className="flex min-h-full flex-col items-center pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(4.3rem+env(safe-area-inset-top))]">
        <ChapterHead index="04" title={chapters.memories.title} sub={chapters.memories.sub} />

        <div className="mx-auto mt-6 grid w-full max-w-5xl grid-cols-2 gap-x-4 gap-y-6 px-5 sm:mt-8 sm:gap-x-7 sm:gap-y-9 sm:px-8 md:grid-cols-3">
          {photos.map((photo, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 + i * 0.075, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => {
                  audio.paper()
                  setActivePolaroid(i)
                }}
                aria-label={`Open memory: ${photo.caption}`}
                className="polaroid-card polaroid pointer-events-auto relative block w-full rounded-[8px] p-2 pb-0 text-left sm:p-2.5 sm:pb-0"
                style={
                  {
                    '--tilt': `${TILTS[i % TILTS.length]}deg`,
                    '--lift': `${LIFTS[i % LIFTS.length]}px`,
                  } as CSSProperties
                }
              >
                {i % 2 === 0 && <span className="tape" aria-hidden="true" />}

                <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#170d26] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.28)]">
                  {photo.src ? (
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      width={960}
                      height={1200}
                      decoding="async"
                      draggable={false}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <PolaroidArt art={photo.art} accent={photo.accent} />
                  )}
                  <span
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.16),transparent_36%)] mix-blend-soft-light"
                    aria-hidden="true"
                  />
                </div>

                <div className="flex min-h-[2.65rem] items-center justify-center px-1 pb-3 pt-2 text-center sm:min-h-[3.15rem] sm:pb-3.5 sm:pt-2.5">
                  <span className="block text-pretty font-hand text-[1.18rem] leading-[1.12] text-cocoa/90 sm:text-[1.46rem]">
                    {photo.caption}
                  </span>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        <p className="mt-8 flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-cream/40">
          <span className="h-px w-8 bg-cream/20" />
          {photos.length} little moments
          <span className="h-px w-8 bg-cream/20" />
        </p>
      </div>

      {/* polaroid tutorial pop-up */}
      <AnimatePresence>
        {showTip && (
          <motion.div
            key="memories-tutorial"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="How to open the photo memories"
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
                  📸
                </span>
                <span className="tut-tap absolute -bottom-1 -right-1 text-[1.55rem] drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">👆</span>
              </div>
              <p className="font-hand text-[1.75rem] leading-[1.1] text-champagne">{copy.tutorialTitle}</p>
              <p className="mx-auto mt-2 max-w-[17rem] text-[0.82rem] leading-[1.6] text-cream/75">{copy.tutorialBody}</p>
              <button
                type="button"
                autoFocus
                onClick={dismissTip}
                className="btn-primary pointer-events-auto mt-4 px-6"
              >
                {copy.tutorialGotIt}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneShell>
  )
}
