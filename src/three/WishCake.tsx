import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { useBirthday } from '../store'
import { isPhoneDevice } from '../lib/device'
import { blowState } from '../lib/blow'
import {
  makeFlameGeometry,
  makeShadowTexture,
  makeSoftDotTexture,
  mulberry32,
} from './textures'

const CANDLE_COLORS = ['#ff8fb8', '#ffd27a', '#c9b6ff', '#9fe3c1', '#ff8fb8']
const CANDLE_X = [-0.34, -0.17, 0, 0.17, 0.34]

interface CakeMatProps {
  phone: boolean
  color: string
  roughness?: number
  metalness?: number
  clearcoat?: number
  clearcoatRoughness?: number
  sheen?: number
  sheenColor?: string
  envMapIntensity?: number
}

/**
 * PBR material switch: creamy clearcoat/sheen on desktop, a lighter standard material on
 * phones where those extra lobes are the most expensive pixels on the page.
 */
function CakeMat({
  phone,
  color,
  roughness = 0.4,
  metalness = 0,
  clearcoat = 0,
  clearcoatRoughness = 0,
  sheen = 0,
  sheenColor = '#ffffff',
  envMapIntensity = 1,
}: CakeMatProps) {
  if (phone) {
    return (
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        envMapIntensity={envMapIntensity}
      />
    )
  }
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      clearcoat={clearcoat}
      clearcoatRoughness={clearcoatRoughness}
      sheen={sheen}
      sheenColor={sheenColor}
      envMapIntensity={envMapIntensity}
    />
  )
}

/* ─────────────────────────  candle + flame  ───────────────────────── */

function Candle({
  x,
  color,
  index,
  out,
  reduced,
  lite,
}: {
  x: number
  color: string
  index: number
  out: boolean
  reduced: boolean
  lite: boolean
}) {
  const flameRef = useRef<THREE.Group>(null)
  const glowRef = useRef<THREE.Sprite>(null)
  const puffsRef = useRef<Array<THREE.Mesh | null>>([])
  const outTime = useRef<number | null>(null)
  const firstFrame = useRef(true)
  const seed = index * 1.73 + 0.4

  const flameGeo = useMemo(() => makeFlameGeometry(lite ? 10 : 20), [lite])
  const glowTex = useMemo(() => makeSoftDotTexture(), [])
  const puffGeo = useMemo(() => new THREE.SphereGeometry(1, lite ? 6 : 14, lite ? 6 : 14), [lite])

  useEffect(() => {
    return () => {
      flameGeo.dispose()
      glowTex.dispose()
      puffGeo.dispose()
    }
  }, [flameGeo, glowTex, puffGeo])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (firstFrame.current) {
      firstFrame.current = false
      if (out) outTime.current = t - 3
    }
    if (out && outTime.current === null) outTime.current = t
    const el = outTime.current === null ? 0 : t - outTime.current
    const power = out ? 0 : blowState.power
    const flick = reduced ? 1 : 0.88 + Math.sin(t * 11 + seed) * 0.08 + Math.sin(t * 23 + seed * 2.3) * 0.05

    if (flameRef.current) {
      const fade = out ? Math.max(0, 1 - el * 7) : 1
      flameRef.current.visible = fade > 0.012
      const lean = power * 0.8
      flameRef.current.rotation.z = -lean
      flameRef.current.rotation.x = Math.sin(t * 5 + seed) * 0.05 * (reduced ? 0 : 1)
      flameRef.current.scale.set(
        fade * (1 + power * 0.22),
        fade * (1 - power * 0.28) * (reduced ? 1 : 0.94 + Math.sin(t * 9.5 + seed) * 0.06),
        fade * (1 + power * 0.22),
      )
      flameRef.current.position.x = power * 0.025
    }

    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.SpriteMaterial
      mat.opacity = out ? Math.max(0, 0.85 - el * 4) * 0.85 : 0.85 * (1 - power * 0.5)
      const gs = out ? 0.7 * Math.max(0, 1 - el * 4) : 0.74 * flick * (1 + power * 0.3)
      glowRef.current.scale.set(Math.max(0.001, gs), Math.max(0.001, gs), 1)
    }

    for (let i = 0; i < 4; i++) {
      const puff = puffsRef.current[i]
      if (!puff) continue
      if (!out) {
        puff.visible = false
        continue
      }
      const k = (el - 0.12 - i * 0.17) / 1.75
      if (k <= 0 || k >= 1) {
        puff.visible = false
        continue
      }
      puff.visible = true
      puff.position.set(
        Math.sin(k * 6 + i * 1.7 + seed) * 0.075 + k * 0.045,
        0.57 + k * 0.95,
        Math.cos(k * 5 + i * 1.2 + seed) * 0.04,
      )
      const sc = 0.032 + k * 0.125
      puff.scale.setScalar(sc)
      const mat = puff.material as THREE.MeshBasicMaterial
      mat.opacity = Math.sin(Math.PI * k) * 0.32
    }
  })

  return (
    <group position={[x, 0.42, 0]}>
      {/* striped candle */}
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.042, 0.048, 0.46, lite ? 16 : 24]} />
        {lite ? (
          <meshStandardMaterial color={color} roughness={0.34} />
        ) : (
          <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.55} clearcoatRoughness={0.3} />
        )}
      </mesh>
      {[0.1, 0.2, 0.3].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.045, 0.0075, lite ? 7 : 8, lite ? 16 : 24]} />
          <meshStandardMaterial color="#fff6ea" roughness={0.5} />
        </mesh>
      ))}
      {/* wick */}
      <mesh position={[0, 0.475, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.065, lite ? 5 : 8]} />
        <meshStandardMaterial color="#3b2a24" roughness={0.85} />
      </mesh>

      {/* flame */}
      <group ref={flameRef} position={[0, 0.5, 0]}>
        <mesh geometry={flameGeo}>
          <meshBasicMaterial
            color="#ff8a3c"
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={flameGeo} scale={0.56} position={[0, 0.03, 0]}>
          <meshBasicMaterial
            color="#fff4c4"
            transparent
            opacity={0.98}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <sprite ref={glowRef} position={[0, 0.13, 0]} scale={[0.74, 0.74, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffa04f"
            transparent
            opacity={0.85}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      </group>

      {/* smoke wisps after the candle is blown out */}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffsRef.current[i] = el
          }}
          geometry={puffGeo}
          visible={false}
        >
          <meshBasicMaterial color="#d8cfe2" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ─────────────────────────  frosting drips  ───────────────────────── */

function Drips({
  radius,
  count,
  baseY,
  color,
  seed,
  lite,
  sphereR = 0.068,
  tube = 0.07,
  minS = 1.5,
  maxS = 3.2,
}: {
  radius: number
  count: number
  baseY: number
  color: string
  seed: number
  lite: boolean
  sphereR?: number
  tube?: number
  minS?: number
  maxS?: number
}) {
  const drops = useMemo(() => {
    const rand = mulberry32(seed)
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.16
      return { a, s: minS + rand() * (maxS - minS) }
    })
  }, [count, seed, minS, maxS])

  return (
    <group>
      <mesh position={[0, baseY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, tube, lite ? 10 : 18, lite ? 64 : 96]} />
        <CakeMat phone={lite} color={color} roughness={0.3} clearcoat={0.7} clearcoatRoughness={0.32} />
      </mesh>
      {drops.map((d, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(d.a) * radius,
            baseY - sphereR * d.s * 0.55,
            Math.sin(d.a) * radius,
          ]}
          scale={[1, d.s, 1]}
        >
          <sphereGeometry args={[sphereR, lite ? 10 : 18, lite ? 10 : 18]} />
          <CakeMat phone={lite} color={color} roughness={0.3} clearcoat={0.7} clearcoatRoughness={0.32} />
        </mesh>
      ))}
    </group>
  )
}

/* ─────────────────────────  the cake  ───────────────────────── */

export function WishCake() {
  const { width: vw, height: vh } = useThree((s) => s.viewport)
  const pxW = useThree((s) => s.size.width)
  const pxH = useThree((s) => s.size.height)
  const wide = pxW >= 720 && vw / vh > 1.08
  // keep the whole cake between the chapter head and the control panel on any screen height
  const scale = wide ? (pxH < 700 ? 0.84 : pxH < 820 ? 1.0 : 1.16) : 0.95
  const rootY = wide ? (pxH < 820 ? 0.25 : 0.24) : 0.16
  const candlesOut = useBirthday((s) => s.candlesOut)
  const reduced = useReducedMotion() ?? false
  const phone = useMemo(() => isPhoneDevice(), [])

  const root = useRef<THREE.Group>(null)
  const spinner = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const startRef = useRef<number | null>(null)
  const outAt = useRef<number | null>(null)

  const glowTex = useMemo(() => makeSoftDotTexture(), [])
  const shadowTex = useMemo(() => makeShadowTexture(), [])

  const pearlsBottom = useMemo(() => {
    const rand = mulberry32(11)
    return Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2
      return { x: Math.cos(a) * 1.085, z: Math.sin(a) * 1.085, a, s: 0.05 + rand() * 0.012 }
    })
  }, [])
  const pearlsTop = useMemo(() => {
    const rand = mulberry32(23)
    return Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2
      return { x: Math.cos(a) * 0.705, z: Math.sin(a) * 0.705, a, s: 0.036 + rand() * 0.01 }
    })
  }, [])
  const rosettes = useMemo(() => {
    const angles = [0.45, 1.15, 2.0, 2.8, 3.65, 4.4, 5.2, 5.85]
    return angles.map((a, i) => ({
      x: Math.cos(a) * 0.49,
      z: Math.sin(a) * 0.49,
      y: 0.455,
      s: i % 2 === 0 ? 1 : 0.86,
    }))
  }, [])

  useEffect(() => {
    return () => {
      glowTex.dispose()
      shadowTex.dispose()
    }
  }, [glowTex, shadowTex])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (startRef.current === null) startRef.current = t
    const lt = t - startRef.current
    const damp = reduced ? 0 : 1
    const appear = Math.min(1, lt / 0.9)
    const ease = 1 - Math.pow(1 - appear, 3)

    if (spinner.current) {
      spinner.current.scale.setScalar(0.7 + 0.3 * ease)
      spinner.current.position.y = Math.sin(t * 0.85) * 0.045 * damp
      spinner.current.rotation.y = Math.sin(t * 0.3) * 0.2 * damp + state.pointer.x * 0.14 * damp
      spinner.current.rotation.x = -state.pointer.y * 0.045 * damp
    }

    if (candlesOut && outAt.current === null) outAt.current = t
    if (lightRef.current) {
      if (candlesOut) {
        const el = t - (outAt.current ?? t)
        lightRef.current.intensity = Math.max(0, 9 * (1 - el * 2.2))
      } else {
        const flick = reduced ? 1 : 0.9 + Math.sin(t * 12.5) * 0.07 + Math.sin(t * 27.3) * 0.04
        lightRef.current.intensity = 9 * flick * (1 - blowState.power * 0.5)
      }
    }
  })

  return (
    <group ref={root} position={[0, rootY, 0]}>
      <group ref={spinner}>
        <group scale={scale}>
          {/* warm candle glow halo */}
          <sprite position={[0, 0.95, -0.6]} scale={[phone ? 3.9 : 4.6, phone ? 3.9 : 4.6, 1]}>
            <spriteMaterial
              map={glowTex}
              color="#ff9a52"
              transparent
              opacity={candlesOut ? 0.12 : phone ? 0.24 : 0.3}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </sprite>

          {/* contact shadow */}
          <mesh position={[0, -1.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.95, phone ? 24 : 48]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.85} depthWrite={false} />
          </mesh>

          {/* plate */}
          <mesh position={[0, -0.955, 0]}>
            <cylinderGeometry args={[1.4, 1.5, 0.085, phone ? 48 : 72]} />
            <CakeMat phone={phone} color="#f1dcc2" metalness={0.55} roughness={0.28} clearcoat={0.5} envMapIntensity={1} />
          </mesh>
          <mesh position={[0, -0.918, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.38, 0.022, phone ? 10 : 12, phone ? 64 : 100]} />
            <CakeMat phone={phone} color="#f2c879" metalness={0.9} roughness={0.2} envMapIntensity={1.2} />
          </mesh>

          {/* bottom tier */}
          <mesh position={[0, -0.55, 0]}>
            <cylinderGeometry args={[1.08, 1.12, 0.72, phone ? 48 : 72]} />
            <CakeMat
              phone={phone}
              color="#ef8cae"
              roughness={0.4}
              clearcoat={0.45}
              clearcoatRoughness={0.4}
              sheen={0.4}
              sheenColor="#ffd6e2"
            />
          </mesh>
          {/* gold ribbon around bottom tier */}
          <mesh position={[0, -0.66, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.105, 0.03, phone ? 10 : 12, phone ? 64 : 100]} />
            <CakeMat phone={phone} color="#f2c879" metalness={0.88} roughness={0.22} envMapIntensity={1.2} />
          </mesh>
          {/* pearl border */}
          {pearlsBottom.map((p, i) => (
            <mesh key={i} position={[p.x, -0.855, p.z]}>
              <sphereGeometry args={[p.s, phone ? 10 : 16, phone ? 10 : 16]} />
              <CakeMat phone={phone} color="#fff7ee" roughness={0.2} clearcoat={1} envMapIntensity={1.1} />
            </mesh>
          ))}
          {/* cream drips on bottom tier */}
          <Drips radius={1.07} count={phone ? 12 : 18} baseY={-0.19} color="#fff1e3" seed={31} sphereR={0.066} tube={0.064} lite={phone} />

          {/* top tier */}
          <mesh position={[0, 0.115, 0]}>
            <cylinderGeometry args={[0.68, 0.72, 0.61, phone ? 44 : 64]} />
            <CakeMat
              phone={phone}
              color="#fff0df"
              roughness={0.42}
              clearcoat={0.4}
              clearcoatRoughness={0.45}
              sheen={0.3}
              sheenColor="#ffffff"
            />
          </mesh>
          {/* gold band on top tier */}
          <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.712, 0.024, phone ? 10 : 12, phone ? 52 : 80]} />
            <CakeMat phone={phone} color="#f2c879" metalness={0.88} roughness={0.22} envMapIntensity={1.2} />
          </mesh>
          {/* strawberry glaze drip on top tier */}
          <Drips radius={0.682} count={phone ? 9 : 13} baseY={0.43} color="#ff8fb8" seed={57} sphereR={0.052} tube={0.052} minS={1.4} maxS={2.9} lite={phone} />
          {/* pearls at the glaze edge */}
          {pearlsTop.map((p, i) => (
            <mesh key={i} position={[p.x, 0.52, p.z]}>
              <sphereGeometry args={[p.s, phone ? 10 : 14, phone ? 10 : 14]} />
              <CakeMat phone={phone} color="#ffe9c9" roughness={0.22} clearcoat={1} metalness={0.15} envMapIntensity={1.2} />
            </mesh>
          ))}

          {/* piped cream rosettes */}
          {rosettes.map((r, i) => (
            <group key={i} position={[r.x, r.y, r.z]} scale={r.s}>
              <mesh scale={[1, 0.74, 1]}>
                <sphereGeometry args={[0.085, phone ? 12 : 20, phone ? 12 : 20]} />
                <CakeMat phone={phone} color="#fff8ef" roughness={0.4} clearcoat={0.5} />
              </mesh>
              <mesh position={[0, 0.085, 0]}>
                <sphereGeometry args={[0.028, phone ? 8 : 12, phone ? 8 : 12]} />
                <CakeMat phone={phone} color="#f2c879" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          ))}

          {/* candles */}
          {CANDLE_X.map((x, i) => (
            <Candle key={i} index={i} x={x} color={CANDLE_COLORS[i]} out={candlesOut} reduced={reduced} lite={phone} />
          ))}

          {/* warm light from the flames */}
          <pointLight ref={lightRef} position={[0, 1.15, 0.45]} color="#ffad5c" intensity={9} distance={7} decay={2} />
        </group>
      </group>
    </group>
  )
}
