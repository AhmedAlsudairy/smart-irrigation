'use client'

import { useRef, useMemo } from 'react'
import { useFrame, type RootState } from '@react-three/fiber'
import * as THREE from 'three'
import { useSensorStore } from '@/store/useSensorStore'

interface PlantModelProps {
  position?: [number, number, number]
  scale?: number
  index?: number
}

export function PlantModel({ position = [0, 0, 0], scale = 1, index = 0 }: PlantModelProps) {
  const { latest } = useSensorStore()
  const groupRef = useRef<THREE.Group>(null)
  const leafRef = useRef<THREE.Mesh>(null)

  const moisture = latest?.soil_moisture ?? 50
  const healthFactor = Math.min(1, Math.max(0, moisture / 100))
  const isHealthy = healthFactor > 0.4

  const leafColor = useMemo(() => {
    const dry = new THREE.Color('#b5860d')
    const wet = new THREE.Color('#22c55e')
    return `#${dry.clone().lerp(wet, healthFactor).getHexString()}`
  }, [healthFactor])

  const stemColor = useMemo(() => {
    const dry = new THREE.Color('#8b6914')
    const healthy = new THREE.Color('#166534')
    return `#${dry.clone().lerp(healthy, healthFactor).getHexString()}`
  }, [healthFactor])

  const swayOffset = index * 0.7

  useFrame((state: RootState) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime + swayOffset
    const wiltAngle = (1 - healthFactor) * 0.4
    groupRef.current.rotation.z = Math.sin(t * 0.8) * 0.04 * healthFactor - wiltAngle
    groupRef.current.rotation.x = Math.cos(t * 0.6) * 0.025 * healthFactor
    if (leafRef.current && isHealthy) {
      const pulse = 1 + Math.sin(t * 1.5 + swayOffset) * 0.035
      leafRef.current.scale.setScalar(pulse)
    }
  })

  const stemHeight = 1.5 * (0.5 + healthFactor * 0.5)
  const stemScale = 0.5 + healthFactor * 0.5

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh castShadow position={[0, stemHeight / 2, 0]}>
        <cylinderGeometry args={[0.04, 0.06, stemHeight, 6]} />
        <meshStandardMaterial color={stemColor} roughness={0.8} />
      </mesh>

      <mesh
        ref={leafRef}
        castShadow
        position={[0, stemHeight, 0]}
        scale={[stemScale, stemScale, stemScale]}
      >
        <sphereGeometry args={[0.4, 8, 8]} />
        <meshStandardMaterial color={leafColor} roughness={0.7} metalness={0.05} />
      </mesh>

      {([-1, 1] as const).map((side, i) => (
        <mesh
          key={i}
          castShadow
          position={[side * 0.3 * stemScale, stemHeight * 0.7, 0]}
          rotation={[0, 0, side * 0.5 * healthFactor]}
        >
          <sphereGeometry args={[0.25, 6, 6]} />
          <meshStandardMaterial color={leafColor} roughness={0.8} />
        </mesh>
      ))}

      <mesh receiveShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.3, 0.35, 0.1, 8]} />
        <meshStandardMaterial color="#5c3d2e" roughness={1} />
      </mesh>
    </group>
  )
}
