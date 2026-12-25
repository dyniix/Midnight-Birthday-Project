import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useBirthday } from '../store'
import { isPhoneDevice } from '../lib/device'

const PALETTE = ['#ff8fb8', '#ffd9a0', '#c9b6ff', '#9fe3c1', '#ffe9c9', '#ff9a62', '#7fd8ff']

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function makeSparkSprite(hex: string): HTMLCanvasElement {
  const size = 64
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const [r, g, b] = hexToRgb(hex)
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.16, `rgba(255,255,255,0.95)`)
  grad.addColorStop(0.3, `rgba(${r},${g},${b},0.9)`)
  grad.addColorStop(0.62, `rgba(${r},${g},${b},0.32)`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  ctx.fill()
  return c
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  ttl: number
  sprite: HTMLCanvasElement
  size: number
  drag: number
  grav: number
  twinkle: number
  cool: boolean
}

interface Flash {
  x: number
  y: number
  age: number
  ttl: number
  sprite: HTMLCanvasElement
  size: number
}

interface Rocket {
  x: number
  y: number
  vx: number
  vy: number
  targetY: number
  colorIdx: number
  prevX: number
  prevY: number
}

type AutoMode = 'off' | 'finale' | 'celebrate' | 'wish'

/**
 * Full-screen canvas fireworks. Sits behind the UI copy so text stays readable.
 * Auto-launches in Celebrate / Finale (and for a few seconds after the candles go out),
 * and fires extra salvos whenever `fireworkKey` bumps.
 * The animation frame loop sleeps whenever there are no sparks or rockets on screen.
 */
export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phase = useBirthday((s) => s.phase)
  const candlesOut = useBirthday((s) => s.candlesOut)
  const fireworkKey = useBirthday((s) => s.fireworkKey)
  const reduced = useReducedMotion() ?? false

  const pendingRef = useRef(0)
  const modeRef = useRef<{ kind: AutoMode; since: number }>({ kind: 'off', since: 0 })
  const reducedRef = useRef(reduced)
  const wakeRef = useRef<() => void>(() => {})
  const syncAutoRef = useRef<() => void>(() => {})
  const clearRef = useRef<() => void>(() => {})

  useEffect(() => {
    reducedRef.current = reduced
    syncAutoRef.current()
  }, [reduced])

  useEffect(() => {
    const prev = modeRef.current.kind
    const kind: AutoMode =
      phase === 'finale'
        ? 'finale'
        : phase === 'celebrate'
          ? 'celebrate'
          : phase === 'wish' && candlesOut
            ? 'wish'
            : 'off'
    if (prev !== kind) {
      modeRef.current = { kind, since: performance.now() }
      /* leaving a fireworks chapter: clear airborne sparks so they don't hang over the next page */
      if (kind === 'off' && prev !== 'off') clearRef.current()
    }
    syncAutoRef.current()
  }, [phase, candlesOut])

  useEffect(() => {
    if (fireworkKey > 0) {
      pendingRef.current += 2
      wakeRef.current()
    }
  }, [fireworkKey])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const phone = isPhoneDevice()
    const maxSparks = phone ? 170 : 460
    const sprites = PALETTE.map(makeSparkSprite)
    const sparks: Spark[] = []
    const flashes: Flash[] = []
    const rockets: Rocket[] = []

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = 1
    let raf = 0
    let running = false
    let last = performance.now()
    let dirty = false
    let time = 0
    let autoTimer: number | null = null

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

    const explode = (x: number, y: number, colorIdx: number) => {
      const low = reducedRef.current
      const count = low ? 26 : phone ? 26 + Math.floor(Math.random() * 10) : 46 + Math.floor(Math.random() * 22)
      const base = sprites[colorIdx % sprites.length]
      const alt = sprites[(colorIdx + 2 + Math.floor(Math.random() * 2)) % sprites.length]
      flashes.push({ x, y, age: 0, ttl: 14, sprite: base, size: low ? 90 : 150 + Math.random() * 60 })
      const speedBase = low ? 2.6 : 3.6 + Math.random() * 1.6
      for (let i = 0; i < count; i++) {
        if (sparks.length >= maxSparks) break
        const angle = Math.random() * Math.PI * 2
        const speed = (0.35 + Math.random() * 0.85) * speedBase
        const cool = Math.random() < 0.2
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          ttl: 46 + Math.random() * 46 + (low ? 0 : 8),
          sprite: cool ? alt : base,
          size: 7 + Math.random() * 10,
          drag: 0.955,
          grav: 0.028,
          twinkle: Math.random() * 12,
          cool,
        })
      }
      // a few long golden trails
      const trails = low ? 4 : phone ? 5 : 10
      for (let i = 0; i < trails; i++) {
        if (sparks.length >= maxSparks) break
        const angle = (i / trails) * Math.PI * 2 + Math.random() * 0.3
        const speed = speedBase * (0.7 + Math.random() * 0.3)
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          ttl: 70 + Math.random() * 26,
          sprite: sprites[1], // gold
          size: 5 + Math.random() * 4,
          drag: 0.972,
          grav: 0.045,
          twinkle: Math.random() * 9,
          cool: true,
        })
      }
    }

    const launchRocket = (forcedColor?: number) => {
      if (rockets.length > (phone ? 5 : 9)) return
      const x = w * (0.12 + Math.random() * 0.76)
      const topBand = reducedRef.current ? 0.2 + Math.random() * 0.2 : 0.1 + Math.random() * 0.34
      const targetY = h * topBand
      const startY = h + 12
      const dist = Math.max(60, startY - targetY)
      const g = 0.13
      rockets.push({
        x,
        y: startY,
        prevX: x,
        prevY: startY,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -Math.sqrt(2 * g * dist),
        targetY,
        colorIdx: forcedColor ?? Math.floor(Math.random() * PALETTE.length),
      })
    }

    const step = (now: number) => {
      raf = 0
      const dt = Math.min(50, now - last)
      last = now
      const f = Math.min(2.2, dt / 16.667)
      time += f

      // queued salvos ("More fireworks" / replays / candle blow-out)
      if (pendingRef.current > 0) {
        const n = pendingRef.current
        pendingRef.current = 0
        const total = reducedRef.current ? Math.min(1, n) : n
        for (let i = 0; i < total; i++) launchRocket()
      }

      const active = sparks.length + flashes.length + rockets.length
      if (active === 0) {
        if (dirty) {
          ctx.clearRect(0, 0, w, h)
          dirty = false
        }
        running = false
        return
      }
      dirty = true

      // fade previous frame softly (keeps the canvas transparent)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.55, 0.2 * f)})`
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      // rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.prevX = r.x
        r.prevY = r.y
        r.vy += 0.13 * f
        r.x += r.vx * f
        r.y += r.vy * f

        ctx.globalAlpha = 0.8
        ctx.strokeStyle = 'rgba(255,236,206,0.85)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(r.x, r.y)
        ctx.lineTo(r.x - r.vx * 3.2, r.y - r.vy * 3.2)
        ctx.stroke()

        ctx.globalAlpha = 0.9
        const spr = sprites[r.colorIdx % sprites.length]
        ctx.drawImage(spr, r.x - 9, r.y - 9, 18, 18)

        if (r.vy >= -1.4 || r.y <= r.targetY) {
          explode(r.x, r.y, r.colorIdx)
          rockets.splice(i, 1)
        }
      }

      // flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i]
        fl.age += f
        const k = 1 - fl.age / fl.ttl
        if (k <= 0) {
          flashes.splice(i, 1)
          continue
        }
        const s = fl.size * (1.25 - 0.5 * k)
        ctx.globalAlpha = k * 0.8
        ctx.drawImage(fl.sprite, fl.x - s / 2, fl.y - s / 2, s, s)
      }

      // sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        p.age += f
        const k = 1 - p.age / p.ttl
        if (k <= 0) {
          sparks.splice(i, 1)
          continue
        }
        const drag = Math.pow(p.drag, f)
        p.vx *= drag
        p.vy = p.vy * drag + p.grav * f
        p.x += p.vx * f
        p.y += p.vy * f

        const tw = 0.62 + 0.38 * Math.sin(p.twinkle + time * 0.32)
        const alpha = Math.min(1, k * 1.25) * tw
        const size = p.size * (0.45 + 0.55 * k) * (p.cool ? 0.85 : 1)
        ctx.globalAlpha = alpha
        ctx.drawImage(p.sprite, p.x - size / 2, p.y - size / 2, size, size)

        if (k < 0.35 && Math.random() < 0.06) {
          // tiny falling ember
          p.vy += 0.12
        }
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      raf = requestAnimationFrame(step)
    }

    const wake = () => {
      if (running) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
    wakeRef.current = wake

    /* Automatic show — driven by timers so the canvas only animates while fireworks exist. */
    const clearAuto = () => {
      if (autoTimer !== null) {
        window.clearTimeout(autoTimer)
        autoTimer = null
      }
    }

    const scheduleAuto = () => {
      clearAuto()
      const mode = modeRef.current
      if (reducedRef.current || mode.kind === 'off') return
      let wait = 0
      if (mode.kind === 'finale') wait = 480 + Math.random() * 360
      else if (mode.kind === 'celebrate') wait = 1500 + Math.random() * 700
      else if (mode.kind === 'wish') {
        const left = 4200 - (performance.now() - mode.since)
        if (left <= 120) return
        wait = Math.min(left, 700 + Math.random() * 450)
      }
      if (wait <= 0) return
      autoTimer = window.setTimeout(() => {
        autoTimer = null
        const m = modeRef.current
        if (reducedRef.current || m.kind === 'off') return
        if (m.kind === 'wish' && performance.now() - m.since >= 4200) return
        launchRocket()
        if (m.kind === 'finale' && Math.random() < 0.45) launchRocket()
        wake()
        scheduleAuto()
      }, wait)
    }

    const syncAuto = () => {
      scheduleAuto()
    }
    syncAutoRef.current = syncAuto
    clearRef.current = () => {
      sparks.length = 0
      flashes.length = 0
      rockets.length = 0
    }
    syncAuto()

    return () => {
      cancelAnimationFrame(raf)
      running = false
      clearAuto()
      wakeRef.current = () => {}
      syncAutoRef.current = () => {}
      clearRef.current = () => {}
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  )
}
