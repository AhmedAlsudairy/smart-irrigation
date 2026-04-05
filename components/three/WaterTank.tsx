'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial, RoundedBox, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useSensorStore } from '@/store/useSensorStore'

export function WaterTank({ position = [4, 0, 0] as [number, number, number] }) {
  const { latest } = useSensorStore()
  const waterRef = useRef<THREE.Mesh>(null)
  const waveRef = useRef({ t: 0 })

  const waterLevel = (latest?.water_level ?? 50) / 100
  const isCritical = (latest?.water_level ?? 100) < 20

  // Water height in the tank (max tank height ~2.5)
  const tankHeight = 2.5
  const waterHeight = Math.max(waterLevel * tankHeight, 0.05)
  const waterYOffset = -tankHeight / 2 + waterHeight / 2

  // Water color: low=red, medium=cyan, high=blue
  const waterColor = useMemo(() => {
    const low = new THREE.Color('#ef4444')
    const mid = new THREE.Color('#00f5ff')
    const high = new THREE.Color('#3b82f6')
    if (waterLevel < 0.3) return low.clone().lerp(mid, waterLevel / 0.3)
    return mid.clone().lerp(high, (waterLevel - 0.3) / 0.7)
  }, [waterLevel])

  useFrame((state) => {
    if (waterRef.current) {
      const t = state.clock.elapsedTime
      // Gentle wave
      waterRef.current.position.y = waterYOffset + Math.sin(t * 2) * 0.02
      // Pulsing scale when sprinkler active
      if (latest?.sprinkler_status) {
        const pulse = 1 + Math.sin(t * 5) * 0.005
        waterRef.current.scale.x = pulse
        waterRef.current.scale.z = pulse
      }
    }
  })

  return (
    <group position={position}>
      {/* Tank glass wall */}
      <RoundedBox args={[1.2, tankHeight, 1.2]} radius={0.05} castShadow receiveShadow>
        <MeshTransmissionMaterial
          backside
          samples={2}
          thickness={0.1}
          roughness={0.05}
          chromaticAberration={0.06}
          color="#ccf2ff"
          opacity={0.25}
          transparent
        />
      </RoundedBox>

      {/* Water fill */}
      <mesh ref={waterRef} position={[0, waterYOffset, 0]} castShadow>
        <boxGeometry args={[1.1, waterHeight, 1.1]} />
        <meshStandardMaterial
          color={waterColor}
          transparent
          opacity={0.75}
          roughness={0.1}
          metalness={0.3}
        />
      </mesh>

      {/* Percentage label area - handled in UI */}
      
      {/* Base */}
      <mesh position={[0, -tankHeight / 2 - 0.1, 0]} receiveShadow>
        <boxGeometry args={[1.4, 0.15, 1.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Pipe */}
      <mesh position={[0, -tankHeight / 2 - 0.2, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.6, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Alert glow when critical */}
      {isCritical && (
        <pointLight color="#ef4444" intensity={2} distance={3} />
      )}
      {/* Water level label */}
      <Html position={[0, tankHeight + 0.4, 0]} center distanceFactor={12}>
        <div
          className={`px-2 py-0.5 rounded-full text-xs font-bold pointer-events-none border whitespace-nowrap ${
            isCritical
              ? 'bg-red-900/80 text-red-300 border-red-500/50'
              : 'bg-blue-900/80 text-blue-300 border-blue-500/40'
          }`}
        >
          💧 {latest?.water_level != null ? `${latest.water_level}%` : '--'}
        </div>
      </Html>
    </group>
  )
}
