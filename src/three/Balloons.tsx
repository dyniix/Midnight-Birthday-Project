import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { TOTAL_BALLOONS } from '../config'
import { useBirthday } from '../store'
import { audio } from '../lib/audio'
import { isPhoneDevice } from '../lib/device'

const COLORS = ['#ff6fa5', '#ffc857', '#7fd8ff', '#b388ff', '#ff9a62', '#7ee0b0', '#ff9ec4', '#ffe08a']

interface Slot {
  fx: number
  fy: number
  s: number
  c: number
}

/** Screen-fraction layout (fx, fy) tuned for desktop and portrait phones. */
const WIDE: Slot[] = [
  { fx: 0.13, fy: 0.45, s: 0.86, c: 0 },
  { fx: 0.25, fy: 0.36, s: 0.74, c: 1 },
  { fx: 0.37, fy: 0.5, s: 0.9, c: 2 },
  { fx: 0.5, fy: 0.37, s: 0.78, c: 3 },
  { fx: 0.63, fy: 0.48, s: 0.86, c: 4 },
  { fx: 0.76, fy: 0.36, s: 0.74, c: 5 },
  { fx: 0.87, fy: 0.46, s: 0.82, c: 6 },
  { fx: 0.5, fy: 0.59, s: 0.66, c: 7 },
]

const NARROW: Slot[] = [
  { fx: 0.23, fy: 0.3, s: 0.54, c: 0 },
  { fx: 0.76, fy: 0.295, s: 0.5, c: 1 },
  { fx: 0.5, fy: 0.39, s: 0.56, c: 2 },
  { fx: 0.185, fy: 0.485, s: 0.5, c: 3 },
  { fx: 0.815, fy: 0.478, s: 0.52, c: 4 },
  { fx: 0.37, fy: 0.575, s: 0.54, c: 5 },
  { fx: 0.69, fy: 0.6, s: 0.5, c: 6 },
  { fx: 0.5, fy: 0.52, s: 0.44, c: 7 },
]

function easeOutBack(x: number) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

function Balloon({
  index,
  slot,
  position,
  onPop,
}: {
  index: number
  slot: Slot
  position: [number, number, number]
  onPop: (index: number, x: number, y: number) => void
}) {
  const group = useRef<THREE.Group>(null)
  const startRef = useRef<number | null>(null)
  const popping = useRef(false)
  const popStart = useRef<number | null>(null)
  const hovered = useRef(false)
  const died = useRef(false)
  const [dead, setDead] = useState(false)
  const reduced = useReducedMotion() ?? false
  const phone = useMemo(() => isPhoneDevice(), [])

  const color = COLORS[slot.c % COLORS.length]
  const phase = index * 1.37 + 0.5

  useEffect(() => {
    return () => {
      if (hovered.current) document.body.style.cursor = 'auto'
    }
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (startRef.current === null) startRef.current = t
    const lt = t - startRef.current
    const damp = reduced ? 0 : 1
    const appear = Math.min(1, Math.max(0, (lt - index * 0.07) / 0.6))

    let s = slot.s * easeOutBack(appear)

    if (popping.current) {
      if (popStart.current === null) popStart.current = t
      const k = Math.min(1, (t - popStart.current) / 0.22)
      s *= (1 + 0.45 * Math.sin(Math.PI * Math.min(1, k * 1.5))) * (1 - k)
      if (k >= 1 && !died.current) {
        died.current = true
        setDead(true)
      }
    } else if (hovered.current) {
      s *= 1.07
    }

    if (group.current) {
      group.current.position.set(
        position[0] + Math.sin(t * 0.55 + phase * 1.3) * 0.06 * damp,
        position[1] + Math.sin(t * 0.85 + phase) * 0.11 * damp,
        position[2],
      )
      group.current.scale.setScalar(Math.max(0.0001, s))
      group.current.rotation.z = Math.sin(t * 0.7 + phase) * 0.07 * damp
    }
  })

  const pop = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (popping.current) return
    popping.current = true
    hovered.current = false
    document.body.style.cursor = 'auto'
    onPop(index, e.nativeEvent.clientX, e.nativeEvent.clientY)
  }
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (popping.current) return
    hovered.current = true
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    hovered.current = false
    document.body.style.cursor = 'auto'
  }

  if (dead) return null

  const material = phone ? (
    <meshStandardMaterial color={color} roughness={0.2} metalness={0.02} envMapIntensity={0.95} />
  ) : (
    <meshPhysicalMaterial
      color={color}
      roughness={0.16}
      metalness={0.02}
      clearcoat={1}
      clearcoatRoughness={0.1}
      sheen={0.6}
      sheenColor="#ffffff"
      sheenRoughness={0.4}
      envMapIntensity={0.95}
    />
  )

  return (
    <group ref={group} position={position}>
      <mesh
        scale={[1, 1.18, 1]}
        onPointerDown={pop}
        onPointerOver={over}
        onPointerOut={out}
      >
        <sphereGeometry args={[0.55, phone ? 32 : 48, phone ? 24 : 36]} />
        {material}
      </mesh>
      {/* knot */}
      <mesh position={[0, -0.69, 0]} onPointerDown={pop} onPointerOver={over} onPointerOut={out}>
        <coneGeometry args={[0.075, 0.13, phone ? 12 : 16]} />
        {material}
      </mesh>
      {/* string */}
      <mesh position={[0.02, -0.99, 0]} rotation={[0, 0, 0.06]}>
        <cylinderGeometry args={[0.005, 0.005, 0.56, 6]} />
        <meshBasicMaterial color="#fff1dd" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      {/* glossy highlight */}
      <mesh position={[-0.24, 0.36, 0.36]}>
        <sphereGeometry args={[0.095, phone ? 12 : 16, phone ? 12 : 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.38} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** 8 glossy balloons floating in the Celebrate scene — pop them all! */
export function Balloons() {
  const { width: vw, height: vh } = useThree((s) => s.viewport)
  const pxW = useThree((s) => s.size.width)
  const wide = pxW >= 720 && vw / vh > 1.08
  const slots = wide ? WIDE : NARROW

  const popBalloon = useBirthday((s) => s.popBalloon)
  const burstConfetti = useBirthday((s) => s.burstConfetti)

  const handlePop = (index: number, _clientX: number, _clientY: number) => {
    void index
    audio.pop()
    burstConfetti()
    const count = popBalloon()
    if (count >= TOTAL_BALLOONS) {
      audio.firework()
      audio.sparkle()
    }
  }

  return (
    <group>
      {slots.map((slot, i) => {
        const x = (slot.fx - 0.5) * vw
        const y = (0.5 - slot.fy) * vh
        return <Balloon key={i} index={i} slot={slot} position={[x, y, 0]} onPop={handlePop} />
      })}
    </group>
  )
}
