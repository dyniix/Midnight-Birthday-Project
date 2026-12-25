import { useCallback, useEffect, useState, type ReactElement } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { birthday, type Phase } from './config'
import { useBirthday } from './store'
import { audio } from './lib/audio'
import { nextPhase, prevPhase } from './lib/nav'
import { Scene3D } from './three/Scene3D'
import { Fireworks } from './components/Fireworks'
import { Confetti } from './components/Confetti'
import { Preloader } from './components/Preloader'
import { BottomNav, ShootingStars, Toast, TopBar } from './components/Chrome'
import { LanternModal, PolaroidModal } from './components/Overlays'
import { IntroGate } from './scenes/IntroGate'
import { Hero } from './scenes/Hero'
import { Wish } from './scenes/Wish'
import { Celebrate } from './scenes/Celebrate'
import { Memories } from './scenes/Memories'
import { VoiceNote } from './scenes/VoiceNote'
import { Lanterns } from './scenes/Lanterns'
import { Letter } from './scenes/Letter'
import { Finale } from './scenes/Finale'
import { Ending } from './scenes/Ending'

function sceneFor(started: boolean, phase: Phase, booted: boolean): ReactElement {
  if (!started) return <IntroGate key="intro" booted={booted} />
  switch (phase) {
    case 'hero':
      return <Hero key="hero" />
    case 'wish':
      return <Wish key="wish" />
    case 'celebrate':
      return <Celebrate key="celebrate" />
    case 'memories':
      return <Memories key="memories" />
    case 'voicenote':
      return <VoiceNote key="voicenote" />
    case 'lanterns':
      return <Lanterns key="lanterns" />
    case 'letter':
      return <Letter key="letter" />
    case 'finale':
      return <Finale key="finale" />
    case 'ending':
      return <Ending key="ending" />
  }
}

export default function App() {
  const started = useBirthday((s) => s.started)
  const phase = useBirthday((s) => s.phase)
  const letterOpen = useBirthday((s) => s.letterOpen)
  /** true once the loading curtain has lifted and the landing page is revealed */
  const [booted, setBooted] = useState(false)
  const handleBooted = useCallback(() => setBooted(true), [])
  /** mount the 3D layer behind the curtain just before it lifts so shaders are warm */
  const [engineOn, setEngineOn] = useState(false)
  const handleWarm = useCallback(() => setEngineOn(true), [])
  /** while the opened letter is being read, hide the persistent chrome for a clean page */
  const readingLetter = started && phase === 'letter' && letterOpen

  /* hand the optional custom song URL to the audio engine once */
  useEffect(() => {
    audio.configure(birthday.songUrl)
  }, [])

  /* keyboard navigation: ← → chapters, Esc closes overlays */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useBirthday.getState()
      if (!s.started) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return

      if (e.key === 'Escape') {
        if (s.activePolaroid !== null) s.setActivePolaroid(null)
        if (s.activeLantern !== null) s.setActiveLantern(null)
        if (s.phase === 'letter' && s.letterOpen) {
          audio.paper()
          s.closeLetter()
        }
        return
      }

      if (s.activePolaroid !== null) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const n = birthday.photos.length
          audio.paper()
          s.setActivePolaroid((s.activePolaroid + (e.key === 'ArrowRight' ? 1 : -1) + n) % n)
        }
        return
      }
      if (s.activeLantern !== null) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const n = birthday.lanternNotes.length
          audio.chime()
          s.setActiveLantern((s.activeLantern + (e.key === 'ArrowRight' ? 1 : -1) + n) % n)
        }
        return
      }

      /* while reading the letter, arrows scroll instead of switching chapters */
      if (s.phase === 'letter' && s.letterOpen) return

      if (e.key === 'ArrowRight') nextPhase()
      else if (e.key === 'ArrowLeft') prevPhase()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative h-full w-full overflow-hidden bg-ink text-cream">
      {/* dreamy sky backdrop, cross-fading per chapter */}
      <div className="sky-bg fixed inset-0 z-0" data-phase={started ? phase : 'intro'}>
        <ShootingStars />
      </div>
      <div className="vignette pointer-events-none fixed inset-0 z-[5]" aria-hidden="true" />

      {/* persistent 3D layer (gift → heart → cake → balloons) — mounts while the curtain still
          covers the screen so WebGL warms up behind the exit fade */}
      {engineOn && <Scene3D />}
      {/* canvas fireworks behind the copy */}
      <Fireworks />

      {/* the current chapter */}
      <AnimatePresence mode="wait" initial={false}>
        {sceneFor(started, phase, booted)}
      </AnimatePresence>

      {/* confetti in front of the copy */}
      <Confetti />

      {started && !readingLetter && (
        <>
          {/* phone-only fade under the top bar so scrolled copy never collides with the chrome */}
          <div className="top-fade" aria-hidden="true" />
          <TopBar />
          <BottomNav />
          <Toast />
        </>
      )}

      {/* film grain on top of everything except modals */}
      <div className="grain pointer-events-none fixed inset-0 z-[60]" aria-hidden="true" />

      <PolaroidModal />
      <LanternModal />

      {/* loading-screen curtain on first open */}
      <AnimatePresence>
        {!started && !booted && <Preloader key="preloader" onDone={handleBooted} onWarm={handleWarm} />}
      </AnimatePresence>
      </main>
    </MotionConfig>
  )
}
