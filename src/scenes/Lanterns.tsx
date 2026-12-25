import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { birthday } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { SceneShell } from '../components/SceneShell'
import { ChapterHead } from '../components/ChapterHead'
import { LanternSvg } from '../components/LanternSvg'
import { Sparkle } from '../components/Icons'

/** Which lantern sits where. Mobile-first positions, `md:` overrides spread them on wide screens. */
const LANTERNS: Array<{ pos: string; size: string; dur: string; delay: string }> = [
  { pos: 'left-[4%] top-[1%] md:left-[5%] md:top-[24%]', size: 'w-[88px] md:w-[112px]', dur: '7s', delay: '0s' },
  { pos: 'left-[38%] top-[15%] md:left-[20%] md:top-[6%]', size: 'w-[98px] md:w-[122px]', dur: '8s', delay: '-2.2s' },
  { pos: 'right-[3%] top-[2%] md:left-[37%] md:right-auto md:top-[38%]', size: 'w-[84px] md:w-[104px]', dur: '7.6s', delay: '-4s' },
  { pos: 'left-[7%] top-[36%] md:left-[53%] md:top-[9%]', size: 'w-[102px] md:w-[128px]', dur: '8.4s', delay: '-1.1s' },
  { pos: 'left-[43%] top-[50%] md:left-[68%] md:top-[40%]', size: 'w-[92px] md:w-[112px]', dur: '7.2s', delay: '-3.1s' },
  { pos: 'right-[6%] top-[35%] md:left-[84%] md:right-auto md:top-[15%]', size: 'w-[98px] md:w-[118px]', dur: '8.8s', delay: '-5.4s' },
]

interface WishLantern {
  id: number
  text: string
}

function RisingWish({ wish }: { wish: WishLantern }) {
  const left = 24 + ((wish.id * 27) % 48)
  const dur = 12 + (wish.id % 3)
  return (
    <div
      className="wish-rise absolute bottom-[-130px] flex w-auto -translate-x-1/2 flex-col items-center"
      style={{ left: `${left}%`, '--dur': `${dur}s` } as CSSProperties}
    >
      <LanternSvg className="lantern-glow h-auto w-[76px] shrink-0" />
      <span className="mt-1.5 w-max max-w-[min(156px,44vw)] -rotate-2 rounded-2xl border border-cream/15 bg-[#260d1e]/85 px-3.5 py-1.5 text-center font-hand text-[1.12rem] leading-[1.15] text-champagne shadow-lg backdrop-blur-sm">
        {wish.text}
      </span>
    </div>
  )
}

/** shown once per visit so the lantern tutorial doesn't repeat while hopping between chapters */
let lanternsTipSeen = false

/** Chapter 5 — clickable sky lanterns reveal notes; write your own wish to launch a new lantern. */
export function Lanterns() {
  const setActiveLantern = useBirthday((s) => s.setActiveLantern)
  const wishLanterns = useBirthday((s) => s.wishLanterns)
  const addWish = useBirthday((s) => s.addWish)
  const showToast = useBirthday((s) => s.showToast)
  const chapters = birthday.chapters
  const copy = birthday.lanterns
  const notes = birthday.lanternNotes
  const [wish, setWish] = useState('')
  const [showTip, setShowTip] = useState(() => !lanternsTipSeen)

  const dismissTip = () => {
    lanternsTipSeen = true
    audio.tap()
    setShowTip(false)
  }

  useEffect(() => {
    if (!showTip) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        lanternsTipSeen = true
        setShowTip(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showTip])

  const open = (i: number) => {
    audio.sparkle()
    audio.tap()
    setActiveLantern(i)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = wish.trim()
    if (!clean) return
    audio.launch()
    addWish(clean)
    setWish('')
    showToast('Tumhari wish ek lantern ban ke aasman me udd gayi ✨')
  }

  return (
    <SceneShell>
      {/* rising user wishes */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {wishLanterns.map((w) => (
          <RisingWish key={w.id} wish={w} />
        ))}
      </div>

      <div className="relative z-10 flex h-full flex-col items-center pt-[calc(4.3rem+env(safe-area-inset-top))]">
        <ChapterHead index="05" title={chapters.lanterns.title} sub={chapters.lanterns.sub} compact />

        {/* lantern field */}
        <div className="lantern-field relative mx-auto w-full max-w-5xl flex-1">
          {/* faint distant lights */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {[
              ['18%', '26%', '3.6s', '0s', 'h-1 w-1'],
              ['62%', '8%', '4.2s', '-1.4s', 'h-1.5 w-1.5'],
              ['84%', '56%', '3.8s', '-2.2s', 'h-1 w-1'],
              ['30%', '66%', '4.6s', '-0.8s', 'h-1 w-1'],
              ['55%', '72%', '3.4s', '-1.9s', 'h-1.5 w-1.5'],
              ['6%', '62%', '4s', '-3s', 'h-1 w-1'],
            ].map(([left, top, dur, delay, size], i) => (
              <span
                key={i}
                className={`twinkle absolute rounded-full bg-gold/80 shadow-[0_0_8px_2px_rgba(255,217,160,0.5)] ${size}`}
                style={{ left, top, '--dur': dur, '--delay': delay } as CSSProperties}
              />
            ))}
          </div>

          {LANTERNS.map((l, i) => (
            <div key={i} className={`absolute ${l.pos}`}>
              <div className="float-anim" style={{ '--dur': l.dur, '--delay': l.delay, '--tilt': '2.5deg' } as CSSProperties}>
                <button
                  type="button"
                  onClick={() => open(i)}
                  aria-label={`Open lantern note ${i + 1} of ${notes.length}`}
                  className="lantern-btn pointer-events-auto relative block rounded-2xl focus:outline-none"
                >
                  {/* embers rising off the lantern */}
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-16" aria-hidden="true">
                    {[0, 1, 2, 3].map((k) => (
                      <span
                        key={k}
                        className="ember absolute top-1/2 h-1 w-1 rounded-full bg-gold shadow-[0_0_7px_2px_rgba(255,200,120,0.85)]"
                        style={
                          {
                            left: `${16 + k * 22}%`,
                            '--dur': `${3.2 + k * 0.55}s`,
                            '--delay': `${k * 0.7}s`,
                            '--drift': `${(k % 2 === 0 ? 1 : -1) * (8 + k * 3)}px`,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </span>

                  <span className="relative block">
                    <LanternSvg className={`lantern-glow h-auto ${l.size}`} />
                    <span
                      className="lantern-floor-glow pointer-events-none absolute inset-x-[6%] bottom-[2%] h-5 rounded-full"
                      aria-hidden="true"
                    />
                    <span
                      className="pulse-ring pointer-events-none absolute inset-[14%] rounded-full border border-gold/25"
                      style={{ animationDelay: `${i * 0.4}s` }}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* write-your-own-wish bar */}
        <div className="flex w-full flex-col items-center gap-2 px-4 pb-[calc(5.2rem+env(safe-area-inset-bottom))]">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-[#1c0f2e]/70 px-3 py-1 text-[0.72rem] font-semibold text-champagne/90 sm:hidden">
            <Sparkle className="h-3 w-3 shrink-0 text-gold" />
            {copy.tapHint}
          </p>
          <p className="hidden max-w-md text-center text-[0.76rem] leading-snug text-cream/55 sm:block">{copy.hint}</p>
          <form
            onSubmit={submit}
            className="glass-strong pointer-events-auto flex w-full max-w-[460px] items-center gap-1.5 rounded-full p-1.5 pl-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
          >
            <label htmlFor="wish-input" className="sr-only">
              {copy.inputLabel}
            </label>
            <input
              id="wish-input"
              type="text"
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              maxLength={90}
              placeholder={copy.inputPlaceholder}
              autoComplete="off"
              enterKeyHint="send"
              className="min-w-0 flex-1 bg-transparent py-2 text-[0.9rem] text-cream placeholder:text-cream/40 focus:outline-none"
            />
            <button type="submit" disabled={!wish.trim()} className="btn-primary btn-sm shrink-0 px-4">
              <Sparkle className="h-[15px] w-[15px]" />
              <span>{copy.send}</span>
            </button>
          </form>
        </div>
      </div>

      {/* lantern tutorial pop-up */}
      <AnimatePresence>
        {showTip && (
          <motion.div
            key="lanterns-tutorial"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="How to open the lantern notes"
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
                <span className="pulse-ring absolute inset-0 rounded-full border border-gold/55" />
                <span className="tut-breathe absolute inset-2.5 grid place-items-center rounded-full border border-gold/35 bg-[radial-gradient(circle_at_34%_28%,rgba(255,224,190,0.3),rgba(240,120,74,0.18)_55%,rgba(21,11,36,0.25))] shadow-[0_0_34px_rgba(255,190,120,0.35)]">
                  <LanternSvg className="h-[62px] w-auto" />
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
