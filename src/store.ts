import { create } from 'zustand'
import { TOTAL_BALLOONS, type Phase } from './config'

interface BirthdayState {
  /** false while the intro gate is showing */
  started: boolean
  phase: Phase
  soundOn: boolean

  /** Candles blown out (flames, smoke, fireworks, petals) */
  candlesOut: boolean
  /** increments whenever confetti should burst */
  confettiKey: number
  /** increments whenever fireworks should burst */
  fireworkKey: number

  activePolaroid: number | null
  activeLantern: number | null
  /** wax seal broken, letter revealed */
  letterOpen: boolean
  wishLanterns: Array<{ id: number; text: string }>
  toast: string | null
  /** increments on replay — remounts 3D scenes so balloons etc. reset */
  replayKey: number
  balloonsPopped: number
  allBalloonsPopped: boolean

  start: () => void
  setPhase: (phase: Phase) => void
  setSound: (on: boolean) => void
  extinguishCandles: () => void
  burstConfetti: () => void
  burstFireworks: () => void
  setActivePolaroid: (index: number | null) => void
  setActiveLantern: (index: number | null) => void
  openLetter: () => void
  closeLetter: () => void
  addWish: (wish: string) => void
  showToast: (message: string | null) => void
  /** returns the new popped count; flips allBalloonsPopped + confetti on the last one */
  popBalloon: () => number
  replay: () => void
}

let toastTimer: ReturnType<typeof setTimeout> | null = null
let wishSeq = 0

export const useBirthday = create<BirthdayState>((set, get) => ({
  started: false,
  phase: 'hero',
  soundOn: true,
  candlesOut: false,
  confettiKey: 0,
  fireworkKey: 0,
  activePolaroid: null,
  activeLantern: null,
  letterOpen: false,
  wishLanterns: [],
  toast: null,
  replayKey: 0,
  balloonsPopped: 0,
  allBalloonsPopped: false,

  start: () =>
    set({
      started: true,
      phase: 'hero',
      candlesOut: false,
    }),

  setPhase: (phase) =>
    set((s) => {
      if (phase === s.phase) return s
      const festive = phase === 'celebrate' || phase === 'finale'
      return {
        phase,
        activePolaroid: null,
        activeLantern: null,
        ...(phase === 'celebrate' ? { balloonsPopped: 0, allBalloonsPopped: false, confettiKey: s.confettiKey + 1 } : {}),
        ...(festive ? { fireworkKey: s.fireworkKey + 1 } : {}),
      }
    }),

  setSound: (on) => set({ soundOn: on }),

  extinguishCandles: () => {
    if (get().candlesOut) return
    set((s) => ({
      candlesOut: true,
      confettiKey: s.confettiKey + 1,
      fireworkKey: s.fireworkKey + 1,
    }))
  },

  burstConfetti: () => set((s) => ({ confettiKey: s.confettiKey + 1 })),
  burstFireworks: () => set((s) => ({ fireworkKey: s.fireworkKey + 1 })),

  setActivePolaroid: (index) => set({ activePolaroid: index }),
  setActiveLantern: (index) => set({ activeLantern: index }),
  openLetter: () => set({ letterOpen: true }),
  closeLetter: () => set({ letterOpen: false }),

  addWish: (wish) => {
    const clean = wish.trim().slice(0, 90)
    if (!clean) return
    wishSeq += 1
    const entry = { id: wishSeq, text: clean }
    set((s) => ({ wishLanterns: [...s.wishLanterns.slice(-5), entry] }))
  },

  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer)
    set({ toast: message })
    if (message) {
      toastTimer = setTimeout(() => set({ toast: null }), 2800)
    }
  },

  popBalloon: () => {
    const s = get()
    if (s.phase !== 'celebrate' || s.balloonsPopped >= TOTAL_BALLOONS) return s.balloonsPopped
    const next = s.balloonsPopped + 1
    const all = next >= TOTAL_BALLOONS
    set({
      balloonsPopped: next,
      allBalloonsPopped: all,
      ...(all ? { confettiKey: s.confettiKey + 1 } : {}),
    })
    return next
  },

  replay: () =>
    set((s) => ({
      phase: 'hero',
      candlesOut: false,
      activePolaroid: null,
      activeLantern: null,
      letterOpen: false,
      wishLanterns: [],
      balloonsPopped: 0,
      allBalloonsPopped: false,
      replayKey: s.replayKey + 1,
      confettiKey: s.confettiKey + 1,
    })),
}))
