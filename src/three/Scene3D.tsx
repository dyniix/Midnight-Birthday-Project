import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles, Stars } from '@react-three/drei'
import { useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useBirthday } from '../store'
import { isPhoneDevice } from '../lib/device'
import { makeMoonTextures, makeSoftDotTexture } from './textures'
import { IntroGift } from './IntroGift'
import { HeroHeart } from './HeroHeart'
import { WishCake } from './WishCake'
import { Balloons } from './Balloons'

/** Neutral studio reflections so glossy materials look rich without loading an HDR file. */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const rt = pmrem.fromScene(room, 0.04)
    scene.environment = rt.texture
    scene.environmentIntensity = 0.55
    invalidate()
    return () => {
      scene.environment = null
      rt.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, invalidate])

  return null
}

function Moon() {
  const { width: vw, height: vh } = useThree((s) => s.viewport)
  const pxW = useThree((s) => s.size.width)
  const phone = useMemo(() => isPhoneDevice(), [])
  const aspect = vw / vh
  const wide = pxW >= 720 && aspect > 1.08
  const compact = wide && aspect < 1.5
  const moon = useMemo(() => makeMoonTextures(phone), [phone])
  const glowTex = useMemo(() => makeSoftDotTexture(), [])
  const ref = useRef<THREE.Group>(null)

  useEffect(() => {
    return () => {
      moon.map.dispose()
      moon.bump.dispose()
      glowTex.dispose()
    }
  }, [moon, glowTex])

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += Math.min(dt, 0.05) * 0.035
  })

  const z = -1.6
  const k = (9 - z) / 9
  // on phones, tuck the moon just below the top-bar controls instead of behind them
  const fx = wide ? (compact ? 0.855 : 0.845) : 0.88
  const fy = wide ? (compact ? 0.22 : 0.165) : 0.13
  const r = wide ? (compact ? 0.76 : 0.95) : 0.34
  const x = (fx - 0.5) * vw * k
  const y = (0.5 - fy) * vh * k

  return (
    <group position={[x, y, z]}>
      <sprite scale={[r * 7.6, r * 7.6, 1]} position={[0, 0, -0.3]}>
        <spriteMaterial
          map={glowTex}
          color="#ffe3c2"
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      {/* start with the near-side maria (texture centre) facing the viewer */}
      <group ref={ref} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <sphereGeometry args={[r, phone ? 48 : 72, phone ? 32 : 56]} />
          <meshStandardMaterial
            map={moon.map}
            bumpMap={moon.bump}
            bumpScale={0.06}
            roughness={0.93}
            metalness={0}
            emissive="#fff1dc"
            emissiveMap={moon.map}
            emissiveIntensity={0.14}
            envMapIntensity={0}
          />
        </mesh>
      </group>
    </group>
  )
}

function SkyScene() {
  const { width: vw, height: vh } = useThree((s) => s.viewport)
  const reduced = useReducedMotion() ?? false
  const phone = useMemo(() => isPhoneDevice(), [])

  return (
    <>
      {/* phones: pull the ambient up a touch to replace the pink fill light (one fewer light
          loop per pixel on mobile GPUs) */}
      <ambientLight intensity={phone ? 0.56 : 0.5} color={phone ? '#ffe4ee' : '#ffe8f0'} />
      <directionalLight position={[5, 6, 8]} intensity={2.1} color="#fff2e2" />
      {!phone && <directionalLight position={[-6, -2, 4]} intensity={0.7} color="#ff9fc2" />}

      <Stars
        radius={62}
        depth={48}
        count={phone ? 340 : 1700}
        factor={3.1}
        saturation={0}
        fade
        speed={reduced ? 0 : phone ? 0.35 : 0.55}
      />
      {!reduced && (
        <Sparkles
          count={phone ? 10 : 54}
          scale={[vw * 1.05, vh * 1.05, 4]}
          size={2.3}
          speed={0.26}
          opacity={0.55}
          color="#ffd9a0"
          position={[0, 0, -1.2]}
        />
      )}
      <Moon />
    </>
  )
}

function SceneContent() {
  const started = useBirthday((s) => s.started)
  const phase = useBirthday((s) => s.phase)
  const replayKey = useBirthday((s) => s.replayKey)
  const activePolaroid = useBirthday((s) => s.activePolaroid)
  const activeLantern = useBirthday((s) => s.activeLantern)
  const invalidate = useThree((s) => s.invalidate)

  // when the canvas is on-demand (calm chapters), make sure every scene swap paints once
  useEffect(() => {
    invalidate()
  }, [invalidate, started, phase, replayKey, activePolaroid, activeLantern])

  return (
    <>
      <StudioEnvironment />
      <SkyScene />
      {!started && <IntroGift />}
      {started && phase === 'hero' && <HeroHeart key={`hero-${replayKey}`} />}
      {started && phase === 'wish' && <WishCake key={`wish-${replayKey}`} />}
      {started && phase === 'celebrate' && <Balloons key={`balloons-${replayKey}`} />}
    </>
  )
}

/**
 * Phones: if a live 3D chapter dips below ~46fps (thermal throttle, heavy vendor skin,
 * power saving), step the WebGL pixel ratio down so motion stays smooth. It only ever
 * steps down, and only while the canvas is actually rendering — each step is small
 * enough that a single slow entry window can't make the scene look soft.
 */
function AdaptiveQuality({ onDrop }: { onDrop: () => void }) {
  const phone = useMemo(() => isPhoneDevice(), [])
  const acc = useRef({ time: 0, frames: 0, warm: 0, slow: 0 })

  useFrame((_, dt) => {
    if (!phone) return
    /* clamp so tab-switch stalls don't count, while a truly slow phone (even 3-5 fps) still accumulates */
    const step = Math.min(Math.max(dt, 0), 0.25)
    const a = acc.current
    a.time += step
    a.frames += 1
    if (a.time < 1.4) return
    const fps = a.frames / a.time
    a.time = 0
    a.frames = 0
    /* ignore the first windows: shader warm-up / scene swap stutter shouldn't cost sharpness */
    if (a.warm < 2) {
      a.warm += 1
      return
    }
    /* only render-scale down after two slow windows in a row, so a single stutter never softens the scene */
    if (fps < 44) a.slow += 1
    else a.slow = 0
    if (a.slow >= 2) {
      a.slow = 0
      onDrop()
    }
  })

  return null
}

/**
 * Persistent full-screen WebGL layer.
 * Pointer events reach the canvas only in the Celebrate phase (for popping balloons).
 */
export function Scene3D() {
  const started = useBirthday((s) => s.started)
  const phase = useBirthday((s) => s.phase)
  const activePolaroid = useBirthday((s) => s.activePolaroid)
  const activeLantern = useBirthday((s) => s.activeLantern)
  const interactive = started && phase === 'celebrate' && activePolaroid === null && activeLantern === null
  const phone = useMemo(() => isPhoneDevice(), [])
  /** Only the chapters with a live 3D centrepiece need a 60fps WebGL loop. */
  const live3D = !started || phase === 'hero' || phase === 'wish' || phase === 'celebrate'
  /** phone render-scale cap: crisp 1.5 by default, stepped down only after two slow windows in a row */
  const [dprCap, setDprCap] = useState(1.5)
  const handleDrop = useCallback(
    () => setDprCap((c) => (c > 1.3 ? 1.25 : c > 1.1 ? 1.05 : c > 0.92 ? 0.9 : c)),
    [],
  )
  const dpr = useMemo<[number, number]>(() => (phone ? [1, dprCap] : [1, 1.75]), [phone, dprCap])
  const gl = useMemo(
    () => ({
      alpha: true,
      antialias: !phone,
      powerPreference: 'high-performance' as const,
      stencil: false,
    }),
    [phone],
  )

  return (
    <div className="fixed inset-0 z-10" style={{ pointerEvents: interactive ? 'auto' : 'none' }} aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={live3D ? 'always' : 'demand'}
        gl={gl}
        camera={{ position: [0, 0, 9], fov: 42, near: 0.1, far: 140 }}
        style={{
          width: '100%',
          height: '100%',
          pointerEvents: interactive ? 'auto' : 'none',
          background: 'transparent',
        }}
      >
        <AdaptiveQuality onDrop={handleDrop} />
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  )
}
