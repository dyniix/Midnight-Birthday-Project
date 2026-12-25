import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { birthday, type VoiceNoteItem } from '../config'
import { audio } from '../lib/audio'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { ChapterHead } from '../components/ChapterHead'
import { ArrowRight, Info, Pause, Play } from '../components/Icons'

/** Deterministic pseudo-waveform bars (0..1). */
const WAVE = Array.from(
  { length: 36 },
  (_, i) => 0.24 + Math.abs(Math.sin(i * 1.37 + 0.4)) * 0.76 * (0.62 + 0.38 * Math.abs(Math.cos(i * 0.47))),
)

function fmt(t: number) {
  const safe = Number.isFinite(t) && t > 0 ? t : 0
  const m = Math.floor(safe / 60)
  const s = Math.floor(safe % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

interface NoteCardProps {
  index: number
  item: VoiceNoteItem
  onBeforePlay: (index: number) => void
  registerAudio: (index: number, el: HTMLAudioElement | null) => void
  onPlay: (index: number) => void
  onStop: (index: number) => void
}

/** One voice note: compact player + a "Context" button that reveals the hidden context & transcript bubble. */
function NoteCard({ index, item, onBeforePlay, registerAudio, onPlay, onStop }: NoteCardProps) {
  const copy = birthday.voiceNote
  const url = item.url
  const bubbleId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const reduced = useReducedMotion() ?? false

  const audioRef = useRef<HTMLAudioElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [contextOpen, setContextOpen] = useState(false)
  const [duration, setDuration] = useState(0)
  const [current, setCurrent] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const progress = duration > 0 ? Math.min(1, current / duration) : 0

  /* when Context opens on a small screen, bring the card up under the top bar so the
     toggle + bubble start are visible instead of tucking the bubble under the fixed chrome.
     Wait for the expand animation to settle first, otherwise the section is not scrollable yet.
     A second pass retries in case the first fired before the layout finished expanding. */
  useEffect(() => {
    if (!contextOpen) return
    const bringCardUp = () => {
      const bubble = bubbleRef.current
      const card = bubble?.closest('article')
      const scroller = bubble?.closest('section')
      if (!card || !scroller) return
      const top =
        card.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 70
      scroller.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
    }
    const first = window.setTimeout(bringCardUp, 400)
    const retry = window.setTimeout(bringCardUp, 680)
    return () => {
      window.clearTimeout(first)
      window.clearTimeout(retry)
    }
  }, [contextOpen, reduced])

  const toggle = async () => {
    const el = audioRef.current
    if (!el || !url) return
    audio.tap()
    if (!el.paused) {
      el.pause()
      return
    }
    onBeforePlay(index)
    if (el.ended) el.currentTime = 0
    try {
      setError(null)
      await el.play()
    } catch {
      setPlaying(false)
      setError(copy.error)
      onStop(index)
    }
  }

  const syncDuration = (el: HTMLAudioElement) => {
    if (Number.isFinite(el.duration) && el.duration > 0) setDuration(el.duration)
  }

  return (
    <article className="glass-strong pointer-events-auto relative overflow-hidden rounded-[1.5rem] p-3.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] short:rounded-[1.35rem] short:p-3 tiny:p-2.5 sm:rounded-[2rem] sm:p-5">
      <span
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
        aria-hidden="true"
      />
      {playing && (
        <span
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-rose/30"
          aria-hidden="true"
        />
      )}

      {/* header row: tag + Context toggle */}
      <div className="flex items-center justify-between gap-2.5">
        <p className="flex min-w-0 items-center gap-2 pl-0.5 text-[0.56rem] font-bold uppercase tracking-[0.24em] text-gold/85 sm:text-[0.62rem]">
          <span className="truncate">{item.tag}</span>
          {playing && (
            <span className="inline-flex h-2.5 shrink-0 items-end gap-[2px]" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="eq-bar block h-2.5 w-[3px] rounded-full bg-rose"
                  style={{ animationDelay: `${i * 0.11}s` }}
                />
              ))}
            </span>
          )}
        </p>

        <button
          type="button"
          onClick={() => {
            audio.tap()
            setContextOpen((v) => !v)
          }}
          aria-label={contextOpen ? copy.hideContextAriaLabel : copy.contextLabel}
          aria-expanded={contextOpen}
          aria-controls={bubbleId}
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] transition-colors duration-200 short:py-1 sm:gap-2 sm:px-3 sm:py-2 sm:text-[0.66rem] ${
            contextOpen
              ? 'border-gold/70 bg-gold/15 text-champagne'
              : 'border-gold/35 bg-cream/[0.05] text-champagne/85 hover:bg-cream/10 hover:text-champagne'
          }`}
        >
          <Info className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          {contextOpen ? copy.hideContextLabel : copy.contextLabel}
        </button>
      </div>

      {/* player row: compact play button + title */}
      <div className="mt-2.5 flex items-center gap-3 short:mt-2 tiny:mt-1.5 sm:mt-3 sm:gap-4">
        <div className="relative grid h-[52px] w-[52px] shrink-0 place-items-center short:h-12 short:w-12 tiny:h-10 tiny:w-10 sm:h-[60px] sm:w-[60px]">
          {playing && (
            <span
              className="pulse-ring pointer-events-none absolute inset-0 rounded-full border border-rose/55"
              aria-hidden="true"
            />
          )}
          <button
            type="button"
            onClick={toggle}
            disabled={!url}
            aria-label={`${playing ? copy.pause : copy.play} ${index + 1}`}
            aria-pressed={playing}
            className="relative grid h-[48px] w-[48px] place-items-center rounded-full border border-cream/25 bg-[radial-gradient(circle_at_32%_26%,#ffd9a8_0%,#ff9fc2_32%,#e2558a_62%,#7a1e46_100%)] text-[#2a0d1c] shadow-[0_12px_28px_-8px_rgba(255,110,160,0.7),inset_0_2px_2px_rgba(255,255,255,0.5),inset_0_-8px_14px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-default disabled:opacity-50 disabled:hover:scale-100 short:h-11 short:w-11 tiny:h-[38px] tiny:w-[38px] sm:h-[56px] sm:w-[56px]"
          >
            {playing ? (
              <Pause className="h-[19px] w-[19px] sm:h-5 sm:w-5" />
            ) : (
              <Play className="h-[19px] w-[19px] translate-x-[2px] sm:h-5 sm:w-5" />
            )}
          </button>
        </div>

        <h3 className="min-w-0 flex-1 text-balance font-display text-[1.06rem] italic leading-[1.25] text-cream short:text-[1.04rem] tiny:text-[0.98rem] sm:text-[1.25rem]">
          {item.title}
        </h3>
      </div>

      {/* waveform with the seek control laid directly over it */}
      <div className="relative mt-2.5 short:mt-2 tiny:mt-1.5 sm:mt-3.5">
        <div className="pointer-events-none flex h-9 items-end gap-[3px] short:h-8 tiny:h-6 sm:h-9" aria-hidden="true">
          {WAVE.map((h, i) => {
            const lit = progress > 0 && (i + 0.5) / WAVE.length <= progress
            return (
              <span
                key={i}
                style={{ height: `${Math.round(h * 100)}%` }}
                className={`block flex-1 rounded-full transition-colors duration-150 ${
                  lit ? 'bg-gradient-to-t from-rose to-gold' : 'bg-cream/15'
                }`}
              />
            )
          })}
        </div>
        <input
          type="range"
          aria-label={`${copy.seekLabel} ${index + 1}`}
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(current, duration || 0)}
          disabled={!duration}
          onChange={(e) => {
            const v = Number(e.target.value)
            const el = audioRef.current
            setCurrent(v)
            if (el) el.currentTime = v
          }}
          className="voice-range absolute left-0 top-1/2 w-full -translate-y-1/2"
        />
      </div>

      {/* footer row: time + status */}
      <div className="mt-1 flex items-center justify-between gap-3 text-[0.66rem] font-semibold tabular-nums short:mt-0.5 tiny:text-[0.62rem] sm:mt-1.5 sm:text-[0.7rem]">
        <span className="text-cream/55">
          {fmt(current)} <span className="text-cream/30">/</span> {duration ? fmt(duration) : '--:--'}
        </span>
        <span className={`flex items-center gap-1.5 ${playing ? 'text-rose' : 'text-cream/50'}`}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              playing ? 'bg-rose shadow-[0_0_8px_2px_rgba(255,143,184,0.7)]' : 'bg-cream/30'
            }`}
            aria-hidden="true"
          />
          {playing ? copy.playingLabel : copy.readyLabel}
        </span>
      </div>

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mt-2 rounded-xl bg-[#a02448]/15 px-3 py-2 text-[0.76rem] font-semibold text-rose"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* hidden by default — context + read-along transcript appear only after tapping "Context" */}
      <AnimatePresence initial={false}>
        {contextOpen && (
          <motion.div
            key="context"
            id={bubbleId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              ref={bubbleRef}
              className="speech-bubble relative mt-3.5 bg-[linear-gradient(155deg,#fff8ee_0%,#ffe9df_100%)] px-4 py-3.5 text-cocoa shadow-[0_20px_44px_-24px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.85)] short:mt-2.5 short:px-3.5 short:py-3 sm:mt-4 sm:px-6 sm:py-5"
            >
              <span
                className="absolute -top-2 left-7 h-4 w-4 rotate-45 rounded-[3px] bg-[#fff8ee]"
                aria-hidden="true"
              />
              <div className="relative">
                <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.24em] text-[#a02448]/80 sm:text-[0.6rem]">
                  <Info className="h-3.5 w-3.5" />
                  {copy.contextHeading}
                </p>
                <p className="mt-1.5 font-body text-[0.82rem] italic leading-[1.65] text-cocoa/85 short:text-[0.8rem] short:leading-[1.6] tiny:text-[0.77rem] tiny:leading-[1.56] sm:text-[0.88rem] sm:leading-[1.7]">
                  {item.context}
                </p>

                <div className="my-3 h-px w-full bg-[#a02448]/15 short:my-2.5" aria-hidden="true" />

                <p className="font-hand text-[1.26rem] leading-none text-[#a02448] short:text-[1.18rem] sm:text-[1.32rem]">{copy.bubbleLabel}</p>
                <p className="mt-2.5 font-body text-[0.83rem] leading-[1.68] text-cocoa/90 short:mt-2 short:text-[0.8rem] short:leading-[1.62] tiny:text-[0.77rem] tiny:leading-[1.58] sm:text-[0.9rem] sm:leading-[1.78]">
                  {item.transcript}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <audio
        ref={(el) => {
          audioRef.current = el
          registerAudio(index, el)
        }}
        src={url ?? undefined}
        preload="metadata"
        className="hidden"
        onLoadedMetadata={(e) => syncDuration(e.currentTarget)}
        onDurationChange={(e) => syncDuration(e.currentTarget)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onPlay={() => {
          setPlaying(true)
          setError(null)
          onPlay(index)
        }}
        onPause={() => {
          setPlaying(false)
          onStop(index)
        }}
        onEnded={() => {
          setPlaying(false)
          setCurrent(0)
          onStop(index)
        }}
        onError={() => {
          if (!url) return
          setPlaying(false)
          setError(copy.error)
          onStop(index)
        }}
      />
    </article>
  )
}

/** Chapter 8 — two little voice notes just before the ending; context stays hidden until tapped. */
export function VoiceNote() {
  const chapters = birthday.chapters
  const copy = birthday.voiceNote
  const audioRefs = useRef<Array<HTMLAudioElement | null>>([])
  const [active, setActive] = useState<number | null>(null)

  /* duck the background music only while one of the notes is actually playing */
  useEffect(() => {
    audio.duck(active !== null)
  }, [active])

  /* leaving the chapter stops playback and brings the music back */
  useEffect(
    () => () => {
      audioRefs.current.forEach((el) => el?.pause())
      audio.duck(false)
    },
    [],
  )

  /* warm the note audio once the chapter has settled, so the first tap plays without buffering */
  useEffect(() => {
    const warm = window.setTimeout(() => {
      audioRefs.current.forEach((el) => {
        if (!el || !el.getAttribute('src')) return
        if (!el.paused || el.currentTime > 0) return
        if (el.preload === 'auto') return
        el.preload = 'auto'
        el.load()
      })
    }, 600)
    return () => window.clearTimeout(warm)
  }, [])

  const handleBeforePlay = (index: number) => {
    audioRefs.current.forEach((el, i) => {
      if (i !== index && el && !el.paused) el.pause()
    })
  }

  const handleStop = (index: number) => {
    setActive((prev) => (prev === index ? null : prev))
  }

  return (
    <SceneShell interactive scroll>
      <div className="flex min-h-full flex-col items-center px-4 pb-[calc(6.2rem+env(safe-area-inset-bottom))] pt-[calc(4.2rem+env(safe-area-inset-top))] short:pb-[calc(5.6rem+env(safe-area-inset-bottom))] short:pt-[calc(4rem+env(safe-area-inset-top))] tiny:pb-[calc(4.7rem+env(safe-area-inset-bottom))] tiny:pt-[calc(3.7rem+env(safe-area-inset-top))] sm:px-6">
        <ChapterHead index="08" title={chapters.voicenote.title} sub={chapters.voicenote.sub} compact className="vn-head" />

        <p className="mt-2.5 max-w-[22rem] px-1 text-balance text-center text-[0.82rem] leading-[1.6] text-cream/65 short:hidden sm:mt-3 sm:max-w-lg sm:text-[0.88rem]">
          {copy.intro}
        </p>

        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="my-auto flex w-full max-w-[720px] flex-col gap-3 pb-1 pt-4 short:gap-2.5 short:pb-0 short:pt-2.5 tiny:gap-2 tiny:pt-2 sm:gap-5 sm:pb-2 sm:pt-6"
        >
          {copy.items.map((item, i) => (
            <NoteCard
              key={i}
              index={i}
              item={item}
              onBeforePlay={handleBeforePlay}
              registerAudio={(idx, el) => {
                audioRefs.current[idx] = el
              }}
              onPlay={setActive}
              onStop={handleStop}
            />
          ))}

          <div className="mt-1.5 flex justify-center short:mt-0 sm:mt-2">
            <button
              type="button"
              onClick={() => {
                audio.tap()
                goToPhase('ending')
              }}
              className="btn-primary vn-next pointer-events-auto px-7"
            >
              {copy.next}
              <ArrowRight className="h-[18px] w-[18px]" />
            </button>
          </div>
        </motion.div>
      </div>
    </SceneShell>
  )
}
