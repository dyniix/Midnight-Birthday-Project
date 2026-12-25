import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { isPhoneDevice } from '../lib/device'
import { makeSoftDotTexture } from './textures'

const GOLD = '#f2c879'

/** Floating ribbon-wrapped gift shown behind the intro gate. */
export function IntroGift() {
  const { width: vw, height: vh } = useThree((s) => s.viewport)
  const wide = vw / vh > 1.05
  const scale = wide ? 1.02 : 0.9
  const baseY = (0.5 - (wide ? 0.255 : 0.245)) * vh
  const reduced = useReducedMotion() ?? false
  const phone = useMemo(() => isPhoneDevice(), [])

  const root = useRef<THREE.Group>(null)
  const startRef = useRef<number | null>(null)
  const glowTex = useMemo(() => makeSoftDotTexture(), [])

  useEffect(() => {
    return () => {
      glowTex.dispose()
    }
  }, [glowTex])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (startRef.current === null) startRef.current = t
    const lt = t - startRef.current
    if (!root.current) return
    const appear = Math.min(1, lt / 0.8)
    const ease = 1 - Math.pow(1 - appear, 3)
    const damp = reduced ? 0 : 1

    root.current.scale.setScalar(scale * (0.55 + 0.45 * ease))
    root.current.position.set(0, baseY + Math.sin(t * 0.9) * 0.1 * damp, 0)
    root.current.rotation.y = 0.25 + Math.sin(t * 0.5) * 0.55 * damp
    root.current.rotation.x = Math.sin(t * 0.4) * 0.08 * damp
    root.current.rotation.z = Math.sin(t * 0.6) * 0.035 * damp
  })

  /* richer clearcoat gloss is worth keeping for the first-impression gift — only the mesh
     density and halo size are trimmed on phones */
  const gold = (
    <meshPhysicalMaterial color={GOLD} metalness={0.85} roughness={0.22} clearcoat={0.5} envMapIntensity={1.1} />
  )

  return (
    <group ref={root}>
      <sprite scale={[phone ? 3.6 : 4.2, phone ? 3.6 : 4.2, 1]} position={[0, 0.1, -0.9]}>
        <spriteMaterial
          map={glowTex}
          color="#ffb86b"
          transparent
          opacity={phone ? 0.36 : 0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* box body */}
      <RoundedBox args={[1.24, 0.98, 1.24]} radius={0.07} smoothness={phone ? 2 : 5}>
        <meshPhysicalMaterial
          color="#ad2350"
          roughness={0.34}
          clearcoat={0.75}
          clearcoatRoughness={0.22}
          sheen={0.5}
          sheenColor="#ff9fc2"
          envMapIntensity={0.9}
        />
      </RoundedBox>

      {/* lid */}
      <RoundedBox args={[1.38, 0.26, 1.38]} radius={0.06} smoothness={phone ? 2 : 5} position={[0, 0.57, 0]}>
        <meshPhysicalMaterial
          color="#c22f5e"
          roughness={0.3}
          clearcoat={0.8}
          clearcoatRoughness={0.2}
          sheen={0.5}
          sheenColor="#ffb0cd"
          envMapIntensity={0.9}
        />
      </RoundedBox>

      {/* ribbons wrapping the body */}
      <mesh>
        <boxGeometry args={[0.16, 0.99, 1.27]} />
        {gold}
      </mesh>
      <mesh>
        <boxGeometry args={[1.27, 0.99, 0.16]} />
        {gold}
      </mesh>
      {/* ribbons wrapping the lid */}
      <mesh position={[0, 0.57, 0]}>
        <boxGeometry args={[0.16, 0.268, 1.41]} />
        {gold}
      </mesh>
      <mesh position={[0, 0.57, 0]}>
        <boxGeometry args={[1.41, 0.268, 0.16]} />
        {gold}
      </mesh>

      {/* bow loops */}
      <mesh position={[-0.19, 0.8, 0]} rotation={[0, 0, 0.42]} scale={[1.2, 0.72, 1]}>
        <torusGeometry args={[0.17, 0.052, phone ? 10 : 20, phone ? 24 : 44]} />
        {gold}
      </mesh>
      <mesh position={[0.19, 0.8, 0]} rotation={[0, 0, -0.42]} scale={[1.2, 0.72, 1]}>
        <torusGeometry args={[0.17, 0.052, phone ? 10 : 20, phone ? 24 : 44]} />
        {gold}
      </mesh>
      {/* ribbon tails */}
      <mesh position={[-0.14, 0.5, 0.71]} rotation={[0.12, 0, 0.32]}>
        <boxGeometry args={[0.085, 0.44, 0.025]} />
        {gold}
      </mesh>
      <mesh position={[0.14, 0.5, 0.71]} rotation={[0.12, 0, -0.32]}>
        <boxGeometry args={[0.085, 0.44, 0.025]} />
        {gold}
      </mesh>
      {/* knot */}
      <mesh position={[0, 0.8, 0.02]}>
        <sphereGeometry args={[0.098, phone ? 12 : 24, phone ? 12 : 24]} />
        {gold}
      </mesh>

      {/* little golden magic motes drifting with the gift */}
      {[
        [1.02, 0.22, 0.4, 0.055],
        [-0.95, 0.62, 0.2, 0.045],
        [0.6, -0.72, 0.55, 0.04],
        [-0.52, -0.44, -0.6, 0.036],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[s, phone ? 8 : 16, phone ? 8 : 16]} />
          <meshBasicMaterial color="#ffe6ba" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
