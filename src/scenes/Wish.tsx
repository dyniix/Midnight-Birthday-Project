import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { blowState, BlowDetector } from '../lib/blow'
import { goToPhase } from '../lib/nav'
import { SceneShell } from '../components/SceneShell'
import { ChapterHead } from '../components/ChapterHead'
import { ArrowRight, Mic, Wind } from '../components/Icons'

const HOLD_SECONDS = 1.5
const RING_R = 52
const RING_C = 2 * Math.PI * RING_R

/** Chapter 2 — hold-to-blow candles on the 3D cake (or really blow into the mic). */
export function Wish() {
  const candlesOut = useBirthday((s) => s.candlesOut)
  const extinguishCandles = useBirthday((s) => s.extinguishCandles)
  const showToast = useBirthday((s) => s.showToast)
  const chapters = birthday.chapters
  const copy = birthday.wish
  const gradId = useId()

  const [active, setActive] = useState(false)
  const [micOn, setMicOn] = useState(false)
  const [micBlowing, setMicBlowing] = useState(false)
  const [micBusy, setMicBusy] = useState(false)
  const [holdFallback, setHoldFallback] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)

  const ringRef = useRef<SVGCircleElement>(null)
  const meterRef = useRef<HTMLSpanElement>(null)
  const powerRef = useRef(0)
  const holdRef = useRef(false)
  const doneRef = useRef(false)
  const aliveRef = useRef(true)
  const finishRef = useRef<() => void>(() => {})

  const streamRef = useRef<MediaStream | null>(null)
  const micCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const micBufRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const detectorRef = useRef(new BlowDetector())
  const blowingUiRef = useRef(false)
  const wakeCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  /* phones/browsers without a mic path at all go straight to the press-and-hold fallback */
  useEffect(() => {
    const md = navigator.mediaDevices
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!md || typeof md.getUserMedia !== 'function' || !AC) setHoldFallback(true)
  }, [])

  /* close the tutorial the moment a real blow is detected, or on Escape */
  useEffect(() => {
    if (micBlowing) setShowTutorial(false)
  }, [micBlowing])

  useEffect(() => {
    if (!showTutorial) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setShowTutorial(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showTutorial])

  /* ── microphone ── */
  const stopMic = useCallback(() => {
    wakeCleanupRef.current?.()
    wakeCleanupRef.current = null
    analyserRef.current = null
    micBufRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {})
      micCtxRef.current = null
    }
    detectorRef.current.reset()
    blowingUiRef.current = false
    if (meterRef.current) meterRef.current.style.transform = 'scaleX(0)'
    setMicBlowing(false)
    setShowTutorial(false)
    setMicOn(false)
  }, [])

  const toggleMic = async () => {
    if (micBusy) return
    if (micOn) {
      stopMic()
      return
    }
    const md = navigator.mediaDevices
    if (!md || typeof md.getUserMedia !== 'function') {
      setHoldFallback(true)
      showToast(
        window.isSecureContext === false
          ? copy.micInsecure
          : 'No mic available on this device — press & hold the button instead 😊',
      )
      return
    }
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) {
      setHoldFallback(true)
      showToast("Mic isn't supported in this browser — press & hold the button instead 😊")
      return
    }

    setMicBusy(true)
    let stream: MediaStream | null = null
    let ctx: AudioContext | null = null
    try {
      // Create + resume inside the tap so mobile browsers treat it as a user gesture.
      ctx = new AC()
      await ctx.resume().catch(() => {})

      // Ask for the raw signal: browser voice processing (noise suppression, AGC, echo
      // cancellation) is tuned for speech and treats breath noise as "noise to remove".
      const raw: MediaTrackConstraints = {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      }
      try {
        stream = await md.getUserMedia({ audio: raw })
      } catch (err) {
        const name = (err as DOMException | undefined)?.name
        if (name === 'OverconstrainedError' || name === 'NotSupportedError' || name === 'TypeError') {
          stream = await md.getUserMedia({ audio: true })
        } else {
          throw err
        }
      }

      if (!aliveRef.current) {
        stream.getTracks().forEach((t) => t.stop())
        void ctx.close().catch(() => {})
        return
      }

      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.2
      // keep the audio graph pulling samples without routing the mic back to the speakers
      const silent = ctx.createGain()
      silent.gain.value = 0
      source.connect(analyser)
      analyser.connect(silent)
      silent.connect(ctx.destination)

      detectorRef.current.reset()
      analyserRef.current = analyser
      micBufRef.current = new Uint8Array(analyser.fftSize)
      streamRef.current = stream
      micCtxRef.current = ctx

      // Mobile browsers can suspend the context while the permission dialog is on
      // screen (especially iOS) — try again now and wake it on the next touch too.
      await ctx.resume().catch(() => {})
      const wake = () => {
        if (ctx?.state === 'suspended') void ctx.resume().catch(() => {})
      }
      window.addEventListener('pointerdown', wake, { passive: true })
      window.addEventListener('touchstart', wake, { passive: true })
      window.addEventListener('keydown', wake)
      wakeCleanupRef.current = () => {
        window.removeEventListener('pointerdown', wake)
        window.removeEventListener('touchstart', wake)
        window.removeEventListener('keydown', wake)
      }

      setMicOn(true)
      setHoldFallback(false)
      setShowTutorial(true)
      audio.tap()
    } catch (err) {
      stream?.getTracks().forEach((t) => t.stop())
      if (ctx) void ctx.close().catch(() => {})
      if (!aliveRef.current) return
      setHoldFallback(true)
      const name = (err as DOMException | undefined)?.name
      showToast(
        name === 'NotFoundError' || name === 'DevicesNotFoundError'
          ? 'No mic found — press & hold the button instead 😊'
          : 'Mic permission denied — no worries, press & hold the button instead 😊',
      )
    } finally {
      if (aliveRef.current) setMicBusy(false)
    }
  }

  /* ── blowing out ── */
  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    holdRef.current = false
    setActive(false)
    stopMic()
    blowState.power = 0
    audio.blow()
    extinguishCandles()
    window.setTimeout(() => audio.chime(), 420)
    window.setTimeout(() => audio.firework(), 950)
  }

  useEffect(() => {
    finishRef.current = finish
  })

  useEffect(() => {
    if (candlesOut) {
      stopMic()
      holdRef.current = false
    }
  }, [candlesOut, stopMic])

  /* clean-up on leaving the chapter */
  useEffect(
    () => () => {
      stopMic()
      holdRef.current = false
      blowState.power = 0
    },
    [stopMic],
  )

  /* the power loop: hold ramps up, a sustained real blow ramps up too, otherwise it fades back down */
  useEffect(() => {
    if (candlesOut) return
    let raf = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dtMs = Math.min(80, Math.max(0, now - last))
      const dt = Math.min(0.05, dtMs / 1000)
      last = now

      const det = detectorRef.current
      const analyser = analyserRef.current
      const buf = micBufRef.current
      const ctx = micCtxRef.current
      if (analyser && buf) {
        if (!ctx || ctx.state !== 'running') {
          /* suspended context hands back empty/stale buffers — never feed those to the detector */
          det.settle()
          if (blowingUiRef.current) {
            blowingUiRef.current = false
            setMicBlowing(false)
          }
          if (meterRef.current) meterRef.current.style.transform = 'scaleX(0)'
        } else {
          analyser.getByteTimeDomainData(buf)
          det.push(buf, dtMs)
          if (blowingUiRef.current !== det.blowing) {
            blowingUiRef.current = det.blowing
            setMicBlowing(det.blowing)
          }
          if (meterRef.current) {
            meterRef.current.style.transform = `scaleX(${det.blowing ? Math.max(0.35, det.meter) : det.meter})`
          }
        }
      }

      let p = powerRef.current
      if (holdRef.current) {
        p += dt / HOLD_SECONDS
      } else if (det.blowing && analyser && buf) {
        // sustained breath: a strong blow fills the ring in ~0.6s, a gentle one in ~1s
        p += dt * (0.72 + det.meter * 0.9)
      } else {
        p -= dt / 0.42
      }

      p = Math.max(0, Math.min(1, p))
      powerRef.current = p
      blowState.power = p

      if (ringRef.current) ringRef.current.style.strokeDashoffset = `${RING_C * (1 - p)}`

      if (p >= 1) {
        finishRef.current()
        return
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [candlesOut])

  /* ── hold button handlers ── */
  const press = (e: PointerEvent<HTMLButtonElement>) => {
    if (doneRef.current || candlesOut) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId)
    } catch {
      /* synthetic pointers have no capture target — holding still works */
    }
    holdRef.current = true
    setActive(true)
    if (ringRef.current === null) return
  }
  const release = () => {
    holdRef.current = false
    setActive(false)
  }
  const keyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return
    e.preventDefault()
    if (doneRef.current || candlesOut) return
    holdRef.current = true
    setActive(true)
  }
  const keyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    release()
  }

  const panel = candlesOut ? 'done' : micOn ? 'mic' : holdFallback ? 'hold' : 'idle'

  const powerRing = (
    <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9c9" />
          <stop offset="0.5" stopColor="#ffd9a0" />
          <stop offset="1" stopColor="#ff8fb8" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r={RING_R} fill="none" stroke="rgba(255,246,234,0.13)" strokeWidth="5" />
      <circle
        ref={ringRef}
        cx="60"
        cy="60"
        r={RING_R}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeDasharray={RING_C}
        strokeDashoffset={RING_C}
      />
    </svg>
  )

  return (
    <SceneShell>
      <div className="flex h-full flex-col items-center justify-between pt-[calc(4.3rem+env(safe-area-inset-top))]">
        <AnimatePresence mode="wait" initial={false}>
          {candlesOut ? (
            <motion.div
              key="granted"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <ChapterHead index="02" title={copy.grantedTitle} sub={copy.grantedSub} compact />
            </motion.div>
          ) : (
            <motion.div
              key="wish"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <ChapterHead index="02" title={chapters.wish.title} sub={chapters.wish.sub} compact />
            </motion.div>
          )}
        </AnimatePresence>

        {/* control panel, just above the bottom nav */}
        <div className="flex w-full justify-center px-5 pb-[calc(5.2rem+env(safe-area-inset-bottom))]">
          <AnimatePresence mode="wait" initial={false}>
            {panel === 'done' && (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="glass-strong pointer-events-auto flex w-full max-w-[400px] flex-col items-center rounded-[2rem] px-6 py-6 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
              >
                <p className="font-hand text-[1.55rem] leading-tight text-champagne">
                  Candles out, wish locked in... ab bas celebration baaki hai! 🎂
                </p>
                <button
                  type="button"
                  onClick={() => {
                    audio.tap()
                    goToPhase('celebrate')
                  }}
                  className="btn-primary mt-4 px-7"
                >
                  {copy.next}
                  <ArrowRight className="h-[17px] w-[17px]" />
                </button>
              </motion.div>
            )}

            {panel === 'idle' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="glass-strong pointer-events-auto w-full max-w-[430px] rounded-[2rem] px-5 pb-4 pt-4 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
              >
                <p className="tall-only mx-auto mb-3 whitespace-nowrap font-hand text-[1.32rem] leading-none text-champagne">
                  {copy.bubble} <span aria-hidden="true">🤫</span>
                </p>
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={micBusy}
                  className="btn-primary pointer-events-auto w-full px-5"
                >
                  {micBusy ? (
                    <span
                      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#2a0d1c]/30 border-t-[#2a0d1c] motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <Mic className="h-[18px] w-[18px]" />
                  )}
                  {micBusy ? copy.micBusy : copy.micOn}
                </button>
                <p className="mx-auto mt-2.5 max-w-[19rem] text-[0.76rem] leading-snug text-cream/65">{copy.micIntro}</p>
                <button
                  type="button"
                  onClick={() => setHoldFallback(true)}
                  className="mt-2.5 text-[0.72rem] font-semibold text-cream/55 underline decoration-cream/25 underline-offset-4 transition-colors hover:text-cream/85"
                >
                  {copy.micSkip}
                </button>
              </motion.div>
            )}

            {panel === 'mic' && (
              <motion.div
                key="mic"
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="glass-strong pointer-events-auto w-full max-w-[430px] rounded-[2rem] px-5 pb-4 pt-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
              >
                <p className="tall-only mx-auto mb-3 whitespace-nowrap font-hand text-[1.32rem] leading-none text-champagne">
                  {copy.bubble} <span aria-hidden="true">🤫</span>
                </p>
                <div className="flex items-center gap-3 min-[360px]:gap-3.5">
                  <div className="relative grid h-[92px] w-[92px] shrink-0 place-items-center min-[360px]:h-[118px] min-[360px]:w-[118px]">
                    {powerRing}
                    {!micBlowing && (
                      <span
                        className="pulse-ring pointer-events-none absolute inset-[11px] rounded-full border border-rose/45"
                        aria-hidden="true"
                      />
                    )}
                    <div className="relative grid h-[66px] w-[66px] place-items-center rounded-full border border-cream/25 bg-[radial-gradient(circle_at_32%_26%,#ffd9a8_0%,#ff9fc2_32%,#e2558a_62%,#7a1e46_100%)] text-[#2a0d1c] shadow-[0_14px_34px_-8px_rgba(255,110,160,0.65),inset_0_2px_2px_rgba(255,255,255,0.5),inset_0_-10px_16px_rgba(0,0,0,0.28)] min-[360px]:h-[84px] min-[360px]:w-[84px]">
                      <Mic className="h-6 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)] min-[360px]:h-8 min-[360px]:w-8" />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 text-left" aria-live="polite">
                    <p className="text-[0.88rem] font-bold leading-snug text-champagne">{copy.micLive}</p>
                    <p className={`mt-1 text-[0.75rem] font-semibold leading-snug ${micBlowing ? 'text-rose' : 'text-cream/65'}`}>
                      {micBlowing ? copy.micBlowing : copy.micWaiting}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full max-w-[190px] overflow-hidden rounded-full bg-cream/10" aria-hidden="true">
                      <span
                        ref={meterRef}
                        className="block h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-gold via-rose to-rose-deep transition-transform duration-75"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={toggleMic}
                      aria-pressed={micOn}
                      className="btn-ghost btn-xs mt-2.5 whitespace-nowrap border-rose/60 text-rose"
                    >
                      <Mic className="h-[14px] w-[14px]" />
                      {copy.micOff}
                      <span className="ml-0.5 hidden h-3 items-end gap-[2px] min-[360px]:flex" aria-hidden="true">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className="eq-bar block h-3 w-[3px] rounded-full bg-rose"
                            style={{ animationDelay: `${i * 0.11}s` }}
                          />
                        ))}
                      </span>
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audio.tap()
                    stopMic()
                    setHoldFallback(true)
                  }}
                  className="mx-auto mt-2 block text-[0.7rem] font-semibold text-cream/50 underline decoration-cream/20 underline-offset-4 transition-colors hover:text-cream/80"
                >
                  {copy.micSkip}
                </button>
              </motion.div>
            )}

            {panel === 'hold' && (
              <motion.div
                key="hold"
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="glass-strong pointer-events-auto w-full max-w-[430px] rounded-[2rem] px-5 pb-4 pt-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
              >
                <p className="tall-only mx-auto mb-3 whitespace-nowrap font-hand text-[1.32rem] leading-none text-champagne">
                  {copy.bubble} <span aria-hidden="true">🤫</span>
                </p>
                <div className="flex items-center gap-3.5">
                  <div className="relative grid h-[118px] w-[118px] shrink-0 place-items-center">
                    {powerRing}
                    {!active && (
                      <>
                        <span
                          className="pulse-ring pointer-events-none absolute inset-[4px] rounded-full border-2 border-gold/75"
                          aria-hidden="true"
                        />
                        <span
                          className="pointer-events-none absolute inset-[10px] rounded-full shadow-[0_0_34px_rgba(255,217,160,0.55)] ring-2 ring-gold/45"
                          aria-hidden="true"
                        />
                      </>
                    )}
                    <button
                      type="button"
                      onPointerDown={press}
                      onPointerUp={release}
                      onPointerCancel={release}
                      onLostPointerCapture={release}
                      onKeyDown={keyDown}
                      onKeyUp={keyUp}
                      onBlur={release}
                      onContextMenu={(e) => e.preventDefault()}
                      aria-label="Hold to blow out the candles"
                      style={{
                        boxShadow: active
                          ? '0 14px 34px -8px rgba(255,110,160,0.65), inset 0 2px 2px rgba(255,255,255,0.4), inset 0 -10px 16px rgba(0,0,0,0.35)'
                          : '0 0 30px rgba(255,217,160,0.6), 0 14px 34px -8px rgba(255,110,160,0.7), inset 0 2px 2px rgba(255,255,255,0.45), inset 0 -10px 16px rgba(0,0,0,0.35)',
                      }}
                      className={`relative grid h-[84px] w-[84px] touch-none select-none place-items-center rounded-full border border-cream/30 bg-[radial-gradient(circle_at_32%_26%,#ffb8d0_0%,#e2558a_40%,#8a2248_78%,#54112b_100%)] text-cream transition-transform duration-200 ${
                        active ? 'scale-105' : 'scale-[1.02] ring-2 ring-champagne/80 active:scale-95'
                      }`}
                    >
                      <Wind className="h-8 w-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]" />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-[0.9rem] font-bold leading-snug text-champagne">{copy.hold}</p>
                    <p className="mt-1 text-[0.73rem] leading-snug text-cream/60">{copy.holdHint}</p>
                    {typeof window !== 'undefined' && window.isSecureContext === false && (
                      <p className="mt-1.5 text-[0.68rem] leading-snug text-gold/85">{copy.micInsecure}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.isSecureContext === false) {
                          showToast(copy.micInsecure)
                          return
                        }
                        setHoldFallback(false)
                      }}
                      className="btn-ghost btn-xs mt-2.5"
                    >
                      <Mic className="h-[14px] w-[14px]" />
                      {copy.micRetry}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* mic tutorial — only after the browser grants microphone access */}
      <AnimatePresence>
        {showTutorial && micOn && !candlesOut && (
          <motion.div
            key="mic-tutorial"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="How to blow out the candles"
            className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center px-5 py-6"
          >
            <div
              className="absolute inset-0 bg-[#06030c]/75 backdrop-blur-sm"
              onClick={() => setShowTutorial(false)}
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
                <span className="pulse-ring absolute inset-0 rounded-full border border-gold/55" />
                <span className="tut-breathe absolute inset-2.5 rounded-full border border-rose/35 bg-[radial-gradient(circle_at_34%_28%,rgba(255,224,190,0.34),rgba(226,85,138,0.2)_55%,rgba(21,11,36,0.25))] shadow-[0_0_38px_rgba(255,180,150,0.35)]" />
                <span className="relative grid h-[66px] w-[66px] place-items-center rounded-full border border-cream/25 bg-[radial-gradient(circle_at_32%_26%,#ffd9a8_0%,#ff9fc2_32%,#e2558a_62%,#7a1e46_100%)] text-[#2a0d1c] shadow-[0_12px_28px_-8px_rgba(255,110,160,0.7),inset_0_2px_2px_rgba(255,255,255,0.5),inset_0_-8px_14px_rgba(0,0,0,0.28)]">
                  <Mic className="h-7 w-7" />
                </span>
                <Wind className="tut-wind absolute left-0 top-1 h-5 w-5 text-gold/90" />
              </div>
              <p className="font-hand text-[1.75rem] leading-[1.1] text-champagne">{copy.micTutorialTitle}</p>
              <p className="mx-auto mt-2 max-w-[17rem] text-[0.82rem] leading-[1.6] text-cream/75">{copy.micTutorialBody}</p>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  audio.tap()
                  setShowTutorial(false)
                }}
                className="btn-primary pointer-events-auto mt-4 px-6"
              >
                {copy.micTutorialGotIt}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneShell>
  )
}
