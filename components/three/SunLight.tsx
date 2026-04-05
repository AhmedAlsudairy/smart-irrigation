'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSensorStore } from '@/store/useSensorStore'

export function SunLight() {
  const { latest } = useSensorStore()
  const lightRef = useRef<THREE.DirectionalLight>(null)
  const sunMeshRef = useRef<THREE.Mesh>(null)

  const lightIntensity = latest?.light_percentage != null
    ? 0.2 + (latest.light_percentage / 100) * 2.5
    : 1.5

  const sunColor = useMemo(() => {
    // Low light: deep orange, full light: bright yellow-white
    const low = new THREE.Color('#ff6600')
    const high = new THREE.Color('#fffbeb')
    const factor = (latest?.light_percentage ?? 70) / 100
    return low.clone().lerp(high, factor)
  }, [latest?.light_percentage])

  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity += (lightIntensity - lightRef.current.intensity) * 0.05
    }
    if (sunMeshRef.current) {
      const t = state.clock.elapsedTime
      sunMeshRef.current.position.x = Math.sin(t * 0.05) * 20
      sunMeshRef.current.position.y = 15 + Math.sin(t * 0.03) * 5
      if (lightRef.current) {
        lightRef.current.position.copy(sunMeshRef.current.position)
      }
    }
  })

  return (
    <>
      {/* Fill light only — shadows handled by Environment's directional light */}
      <directionalLight
        ref={lightRef}
        color={sunColor}
        intensity={lightIntensity * 0.6}
      />
      {/* Visible sun disc */}
      <mesh ref={sunMeshRef} position={[20, 15, -20]}>
        <sphereGeometry args={[1.5, 16, 16]} />
        <meshBasicMaterial color={sunColor} />
      </mesh>
      <pointLight
        color={sunColor}
        intensity={lightIntensity * 0.3}
        distance={50}
        position={[20, 15, -20]}
      />
    </>
  )
}
