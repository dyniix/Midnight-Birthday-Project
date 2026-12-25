import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useBirthday } from '../store'
import { isPhoneDevice } from '../lib/device'

const COLORS = [
  '#ff8fb8',
  '#ffc2d6',
  '#ffd9a0',
  '#ffe9c9',
  '#fff6ea',
  '#c9b6ff',
  '#9fe3c1',
  '#e2558a',
  '#ff9a62',
  '#7fd8ff',
]

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  color: string
  rot: number
  vr: number
  tilt: number
  tiltSpeed: number
  shape: 0 | 1 // 0 rectangle streamer, 1 round dot
  sway: number
  drag: number
  grav: number
}

type Drizzle = 'off' | 'celebrate' | 'finale'

/**
 * Full-screen confetti canvas sitting in front of the copy.
 * Every bump of `confettiKey` fires a celebratory burst; Celebrate / Finale add a soft drizzle.
 * The animation frame loop only runs while there is something to draw (or drizzle to spawn),
 * so idle chapters cost zero CPU.
 */
export function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phase = useBirthday((s) => s.phase)
  const confettiKey = useBirthday((s) => s.confettiKey)
  const reduced = useReducedMotion() ?? false

  const pendingRef = useRef(0)
  const drizzleRef = useRef<Drizzle>('off')
  const reducedRef = useRef(reduced)
  const wakeRef = useRef<() => void>(() => {})
  const clearRef = useRef<() => void>(() => {})
  const keyNowRef = useRef(confettiKey)

  useEffect(() => {
    reducedRef.current = reduced
  }, [reduced])

  useEffect(() => {
    const keyAt = keyNowRef.current
    drizzleRef.current = phase === 'finale' ? 'finale' : phase === 'celebrate' ? 'celebrate' : 'off'
    wakeRef.current()
    /* leaving a confetti chapter: sweep leftover pieces so they don't trail into calmer pages.
       A simultaneous key bump (Replay it) means a fresh burst is intended — keep it. */
    if (drizzleRef.current === 'off') {
      const t = window.setTimeout(() => {
        if (keyNowRef.current === keyAt && drizzleRef.current === 'off') clearRef.current()
      }, 80)
      return () => window.clearTimeout(t)
    }
  }, [phase])

  useEffect(() => {
    keyNowRef.current = confettiKey
    if (confettiKey > 0) {
      pendingRef.current += 1
      wakeRef.current()
    }
  }, [confettiKey])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const phone = isPhoneDevice()
    const maxPieces = phone ? 110 : 240
    const pieces: Piece[] = []
    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = 1
    let raf = 0
    let running = false
    let last = performance.now()
    let drizzleAcc = 0

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.1 : 1.75)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const push = (p: Piece) => {
      if (pieces.length < maxPieces) pieces.push(p)
    }

    const makePiece = (origin: 'rain' | 'left' | 'right' | 'drizzle', low: boolean): Piece => {
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      const isDot = Math.random() < 0.28
      const baseW = isDot ? 6 + Math.random() * 6 : 6 + Math.random() * 6
      const baseH = isDot ? baseW : 10 + Math.random() * 10

      if (origin === 'drizzle') {
        return {
          x: Math.random() * w,
          y: -20,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 0.9 + Math.random() * 1.5,
          w: baseW * 0.85,
          h: baseH * 0.85,
          color,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.16,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.06 + Math.random() * 0.1,
          shape: isDot ? 1 : 0,
          sway: 0.5 + Math.random() * 0.8,
          drag: 0.997,
          grav: 0.018,
        }
      }
      if (origin === 'left' || origin === 'right') {
        const dir = origin === 'left' ? 1 : -1
        return {
          x: origin === 'left' ? -12 : w + 12,
          y: h * (0.78 + Math.random() * 0.14),
          vx: dir * ((low ? 4 : 5.5) + Math.random() * 7),
          vy: -((low ? 7 : 8.5) + Math.random() * 6.5),
          w: baseW * 1.15,
          h: baseH * 1.15,
          color,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.28,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.1 + Math.random() * 0.14,
          shape: isDot ? 1 : 0,
          sway: 0.3 + Math.random() * 0.5,
          drag: 0.988,
          grav: 0.14,
        }
      }
      // rain from above
      return {
        x: Math.random() * w,
        y: -30 - Math.random() * h * 0.35,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.4 + Math.random() * 3.4,
        w: baseW,
        h: baseH,
        color,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.07 + Math.random() * 0.13,
        shape: isDot ? 1 : 0,
        sway: 0.5 + Math.random() * 1.1,
        drag: 0.995,
        grav: 0.045,
      }
    }

    const spawnBurst = () => {
      const low = reducedRef.current
      const rain = low ? 26 : phone ? 30 : 64
      const side = low ? 7 : phone ? 8 : 18
      for (let i = 0; i < rain; i++) push(makePiece('rain', low))
      for (let i = 0; i < side; i++) {
        push(makePiece('left', low))
        push(makePiece('right', low))
      }
    }

    const spawnDrizzle = (mode: Drizzle) => {
      void mode
      push(makePiece('drizzle', reducedRef.current))
    }

    const step = (now: number) => {
      raf = 0
      const dt = Math.min(50, now - last)
      last = now
      const f = Math.min(2.2, dt / 16.667)

      if (pendingRef.current > 0) {
        pendingRef.current = 0
        spawnBurst()
      }

      const mode = drizzleRef.current
      if (mode !== 'off' && !reducedRef.current) {
        drizzleAcc += f
        const interval = mode === 'finale' ? 30 : 22
        if (drizzleAcc >= interval) {
          drizzleAcc = 0
          spawnDrizzle(mode)
        }
      }

      ctx.clearRect(0, 0, w, h)

      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i]
        p.vy = Math.min(p.vy + p.grav * f, 4.6)
        const drag = Math.pow(p.drag, f)
        p.vx *= drag
        p.x += (p.vx + Math.sin(p.tilt) * p.sway) * f
        p.y += p.vy * f
        p.rot += p.vr * f
        p.tilt += p.tiltSpeed * f

        if (p.y > h + 70 || p.x < -180 || p.x > w + 180) {
          pieces.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        const flutter = 0.22 + Math.abs(Math.cos(p.tilt)) * 0.78
        ctx.scale(1, flutter)
        ctx.globalAlpha = 0.94
        ctx.fillStyle = p.color
        if (p.shape === 1) {
          ctx.beginPath()
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        }
        ctx.restore()
      }

      const drizzleActive = drizzleRef.current !== 'off' && !reducedRef.current
      if (pieces.length > 0 || drizzleActive || pendingRef.current > 0) {
        raf = requestAnimationFrame(step)
      } else {
        running = false
      }
    }

    const wake = () => {
      if (running) return
      const drizzleActive = drizzleRef.current !== 'off' && !reducedRef.current
      if (pieces.length === 0 && !drizzleActive && pendingRef.current === 0) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
    wakeRef.current = wake
    clearRef.current = () => {
      pieces.length = 0
    }
    wake()

    return () => {
      cancelAnimationFrame(raf)
      running = false
      wakeRef.current = () => {}
      clearRef.current = () => {}
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] h-full w-full"
    />
  )
}
