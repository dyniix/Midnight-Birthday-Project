import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { ArrowLeft, ArrowRight, Close } from './Icons'
import { PolaroidArt } from './PolaroidArt'
import { LanternSvg } from './LanternSvg'

/* ─────────────────────────  POLAROID LIGHTBOX  ───────────────────────── */

export function PolaroidModal() {
  const index = useBirthday((s) => s.activePolaroid)
  const setActive = useBirthday((s) => s.setActivePolaroid)
  const photos = birthday.photos
  const open = index !== null
  const safeIndex = open ? Math.min(Math.max(index, 0), photos.length - 1) : 0
  const photo = photos[safeIndex]

  const close = () => {
    audio.tap()
    setActive(null)
  }
  const step = (dir: number) => {
    if (!open) return
    audio.paper()
    setActive((safeIndex + dir + photos.length) % photos.length)
  }

  return (
    <AnimatePresence>
      {open && photo && (
        <motion.div
          key="polaroid-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Memory: ${photo.caption}`}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center px-4 py-6"
        >
          <div className="absolute inset-0 bg-[#06030c]/90" onClick={close} aria-hidden="true" />

          <button
            type="button"
            onClick={close}
            aria-label="Close memory"
            className="icon-btn absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10"
          >
            <Close className="h-[18px] w-[18px]" />
          </button>

          <motion.div
            key={safeIndex}
            initial={{ opacity: 0, y: 28, scale: 0.9, rotate: safeIndex % 2 ? 3 : -3 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: safeIndex % 2 ? 1.1 : -1.1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="polaroid relative z-[1] w-[min(82vw,350px,46vh)] rounded-[10px] p-2.5 pb-0 sm:p-3 sm:pb-0"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[5px] bg-[#170d26] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]">
              {photo.src ? (
                <img
                  src={photo.src}
                  alt={photo.caption}
                  width={960}
                  height={1200}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              ) : (
                <PolaroidArt art={photo.art} accent={photo.accent} />
              )}
            </div>
            <div className="px-1 pb-3 pt-2.5 text-center">
              <p className="font-hand text-[1.7rem] leading-none text-cocoa">{photo.caption}</p>
              <p className="mt-1.5 font-hand text-[1.28rem] leading-snug text-cocoa/70">{photo.note}</p>
            </div>
          </motion.div>

          <div className="relative z-[1] mt-5 flex items-center gap-3">
            <button type="button" onClick={() => step(-1)} aria-label="Previous memory" className="icon-btn icon-btn-sm">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[4.4rem] text-center text-[0.7rem] font-bold uppercase tracking-[0.22em] text-cream/70">
              {String(safeIndex + 1).padStart(2, '0')} <span className="text-cream/35">/</span>{' '}
              {String(photos.length).padStart(2, '0')}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next memory" className="icon-btn icon-btn-sm">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ─────────────────────────  LANTERN NOTE MODAL  ───────────────────────── */

export function LanternModal() {
  const index = useBirthday((s) => s.activeLantern)
  const setActive = useBirthday((s) => s.setActiveLantern)
  const notes = birthday.lanternNotes
  const open = index !== null
  const safeIndex = open ? Math.min(Math.max(index, 0), notes.length - 1) : 0

  const close = () => {
    audio.tap()
    setActive(null)
  }
  const step = (dir: number) => {
    if (!open) return
    audio.chime()
    setActive((safeIndex + dir + notes.length) % notes.length)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="lantern-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          role="dialog"
          aria-modal="true"
          aria-label="Lantern note"
          className="fixed inset-0 z-[80] flex items-center justify-center px-5 py-6"
        >
          <div className="absolute inset-0 bg-[#06030c]/90" onClick={close} aria-hidden="true" />

          <button
            type="button"
            onClick={close}
            aria-label="Close lantern note"
            className="icon-btn absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10"
          >
            <Close className="h-[18px] w-[18px]" />
          </button>

          <motion.div
            key={safeIndex}
            initial={{ opacity: 0, y: 26, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong relative z-[1] w-full max-w-[400px] rounded-[2rem] px-7 pb-6 pt-2 text-center shadow-[0_34px_90px_-26px_rgba(0,0,0,0.92)]"
          >
            <div
              className="pointer-events-none absolute inset-x-8 top-0 h-32 rounded-full bg-[radial-gradient(closest-side,rgba(255,170,90,0.34),transparent)]"
              aria-hidden="true"
            />

            <div
              className="float-anim relative mx-auto -mt-12 w-fit"
              style={{ '--dur': '5.5s' } as CSSProperties}
            >
              <LanternSvg className="lantern-glow h-[128px] w-auto" />
            </div>

            <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.28em] text-gold/85">
              Lantern {String(safeIndex + 1).padStart(2, '0')} of {String(notes.length).padStart(2, '0')}
            </p>

            <p className="mt-3 font-hand text-[1.95rem] leading-[1.25] text-champagne">“{notes[safeIndex]}”</p>
            <p className="mt-2.5 font-signature text-[1.35rem] font-semibold uppercase leading-none tracking-[0.05em] text-rose">
              — {birthday.sender}
            </p>

            <div className="mt-5 flex items-center justify-center gap-3">
              <button type="button" onClick={() => step(-1)} aria-label="Previous lantern note" className="icon-btn icon-btn-sm">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5 px-1">
                {notes.map((_, i) => (
                  <span
                    key={i}
                    className={`block rounded-full transition-all duration-300 ${
                      i === safeIndex ? 'h-[5px] w-4 bg-gradient-to-r from-gold to-rose' : 'h-[5px] w-[5px] bg-cream/25'
                    }`}
                  />
                ))}
              </div>
              <button type="button" onClick={() => step(1)} aria-label="Next lantern note" className="icon-btn icon-btn-sm">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
