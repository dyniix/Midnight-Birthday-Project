import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { isPhoneDevice } from '../lib/device'
import { makeHeartGeometry, makeSoftDotTexture } from './textures'

const ORBIT_DOTS: Array<[radius: number, angle: number, size: number, color: string]> = [
  [1.52, 0.4, 0.075, '#ffe2b0'],
  [1.52, 2.3, 0.055, '#ffd0de'],
  [1.52, 4.2, 0.09, '#ffe9c9'],
  [1.52, 5.5, 0.045, '#ffc2d6'],
]

/** Glossy 3D heart with a gold orbit — the hero centrepiece. */
export function HeroHeart() {
  const { width: vw, height: vh } = useThree((s) => s.viewport)
  const pxW = useThree((s) => s.size.width)
  const pxH = useThree((s) => s.size.height)
  const aspect = vw / vh
  const wide = pxW >= 720 && aspect > 1.08
  const compact = wide && aspect < 1.5
  // short portrait phones: lift + shrink the heart so it sits in the free pocket above the copy
  const shortPortrait = !wide && aspect < 0.72 && pxH <= 730
  const tinyPortrait = shortPortrait && pxH <= 600
  const fx = wide ? (compact ? 0.775 : 0.735) : 0.5
  const fy = wide ? 0.45 : tinyPortrait ? 0.225 : shortPortrait ? 0.27 : 0.345
  const baseScale = wide ? (compact ? 1.28 : 1.56) : tinyPortrait ? 0.54 : shortPortrait ? 0.66 : 0.8
  const baseX = (fx - 0.5) * vw
  const baseY = (0.5 - fy) * vh
  const reduced = useReducedMotion() ?? false
  const phone = useMemo(() => isPhoneDevice(), [])

  const root = useRef<THREE.Group>(null)
  const orbit = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const startRef = useRef<number | null>(null)

  const geo = useMemo(() => makeHeartGeometry(phone), [phone])
  const glowTex = useMemo(() => makeSoftDotTexture(), [])

  useEffect(() => {
    return () => {
      geo.dispose()
      glowTex.dispose()
    }
  }, [geo, glowTex])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (startRef.current === null) startRef.current = t
    const lt = t - startRef.current
    const damp = reduced ? 0 : 1
    const appear = Math.min(1, lt / 0.95)
    // ease-out-back so the heart pops in softly
    const c1 = 1.4
    const c3 = c1 + 1
    const back = 1 + c3 * Math.pow(appear - 1, 3) + c1 * Math.pow(appear - 1, 2)

    if (root.current) {
      root.current.scale.setScalar(baseScale * Math.max(0, back))
      root.current.position.set(
        baseX + state.pointer.x * 0.12 * damp,
        baseY + Math.sin(t * 0.9) * 0.11 * damp,
        0,
      )
      root.current.rotation.y = 0.18 + Math.sin(t * 0.5) * 0.3 * damp + state.pointer.x * 0.28 * damp
      root.current.rotation.x = -state.pointer.y * 0.12 * damp + Math.sin(t * 0.7) * 0.04 * damp
      root.current.rotation.z = Math.sin(t * 0.55) * 0.03 * damp
    }
    if (orbit.current) orbit.current.rotation.z = t * 0.32 * damp
    if (ring.current) ring.current.rotation.z = 0.2 + Math.sin(t * 0.4) * 0.25 * damp
  })

  return (
    <group ref={root}>
      {/* rosy halo */}
      <sprite scale={[phone ? 4.3 : 5.6, phone ? 4.3 : 5.6, 1]} position={[0, -0.05, -0.9]}>
        <spriteMaterial
          map={glowTex}
          color="#ff6a9f"
          transparent
          opacity={phone ? 0.34 : 0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* gold halo ring */}
      <mesh ref={ring} rotation={[1.12, 0.12, 0.2]}>
        <torusGeometry args={[1.5, 0.017, phone ? 8 : 14, phone ? 56 : 140]} />
        <meshPhysicalMaterial color="#f4c97c" metalness={0.9} roughness={0.2} envMapIntensity={1.3} />
      </mesh>

      {/* the heart */}
      <mesh geometry={geo} rotation={[0, 0, 0.03]}>
        <meshPhysicalMaterial
          color="#ff5c94"
          roughness={0.17}
          metalness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.12}
          sheen={0.9}
          sheenColor="#ffe0ea"
          sheenRoughness={0.45}
          emissive="#5a0b2a"
          emissiveIntensity={0.34}
          envMapIntensity={1.0}
        />
      </mesh>

      {/* second, slightly larger glassy shell for a juicy rim (desktop only — pure overdraw on phones) */}
      {!phone && (
        <mesh geometry={geo} scale={1.045}>
          <meshPhysicalMaterial
            color="#ffd3e2"
            transparent
            opacity={0.12}
            roughness={0.05}
            clearcoat={1}
            transmission={0}
            envMapIntensity={1.4}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* orbiting pearls */}
      <group ref={orbit}>
        {ORBIT_DOTS.map(([r, a, s, color], i) => (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0.25]}>
            <sphereGeometry args={[s, phone ? 8 : 18, phone ? 8 : 18]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* tiny sparkle stars */}
      {[
        [-1.55, 1.35, 0.2, 0.04],
        [1.7, -0.9, 0.3, 0.05],
        [1.1, 1.75, -0.2, 0.035],
        [-1.2, -1.5, 0.2, 0.03],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]}>
          <octahedronGeometry args={[s, 0]} />
          <meshBasicMaterial color="#ffe7c2" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
