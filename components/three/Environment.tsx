'use client'

import { useRef } from 'react'
import { Sky, Cloud, Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSensorStore } from '@/store/useSensorStore'

export function Environment() {
  const { latest } = useSensorStore()
  const lightRef = useRef<THREE.DirectionalLight>(null)
  const ambientRef = useRef<THREE.AmbientLight>(null)

  // Map light_percentage (0-100) to sun intensity (0.1–2.5)
  const lightIntensity = latest?.light_percentage != null
    ? 0.1 + (latest.light_percentage / 100) * 2.4
    : 1.5

  // Sun elevation: map light_percentage to sun angle
  const sunElevation = latest?.light_percentage != null
    ? 5 + (latest.light_percentage / 100) * 85
    : 45

  useFrame(() => {
    if (lightRef.current) {
      lightRef.current.intensity += (lightIntensity - lightRef.current.intensity) * 0.05
    }
  })

  return (
    <>
      {/* Ambient fill */}
      <ambientLight ref={ambientRef} color="#b0c4ff" intensity={0.3} />

      {/* Sun directional light */}
      <directionalLight
        ref={lightRef}
        position={[10, 20, 10]}
        intensity={lightIntensity}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={500}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />

      {/* Hemisphere light for sky/ground */}
      <hemisphereLight args={['#87ceeb', '#228b22', 0.4]} />

      {/* Sky */}
      <Sky
        distance={450000}
        sunPosition={[0, Math.sin((sunElevation * Math.PI) / 180), -1]}
        inclination={0.2}
        azimuth={0.25}
        turbidity={8}
        rayleigh={0.5}
      />

      {/* Stars at night */}
      {sunElevation < 20 && <Stars radius={200} depth={50} count={2000} factor={4} fade />}
    </>
  )
}
