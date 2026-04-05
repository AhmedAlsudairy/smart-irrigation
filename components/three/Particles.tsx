'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSensorStore } from '@/store/useSensorStore'

const PARTICLE_COUNT = 220

export function Particles() {
  const { latest } = useSensorStore()
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const isSprinklerOn = latest?.sprinkler_status ?? false

  // All random values precomputed once — no Math.random() in useFrame
  const { positions, velocities, sizes } = useMemo(() => {
    const positions: [number, number, number][] = []
    const velocities: [number, number, number][] = []
    const sizes: number[] = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions.push([
        (Math.random() - 0.5) * 12,
        Math.random() * 8 + 2,
        (Math.random() - 0.5) * 12,
      ])
      velocities.push([
        (Math.random() - 0.5) * 0.01,
        -(Math.random() * 0.04 + 0.02),
        (Math.random() - 0.5) * 0.01,
      ])
      sizes.push(0.028 + Math.random() * 0.018)
    }
    return { positions, velocities, sizes }
  }, [])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(() => {
    if (!meshRef.current || !isSprinklerOn) return

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i][0] += velocities[i][0]
      positions[i][1] += velocities[i][1]
      positions[i][2] += velocities[i][2]

      if (positions[i][1] < -0.5) {
        positions[i][0] = (Math.random() - 0.5) * 12
        positions[i][1] = Math.random() * 4 + 4
        positions[i][2] = (Math.random() - 0.5) * 12
      }

      dummy.position.set(positions[i][0], positions[i][1], positions[i][2])
      dummy.scale.setScalar(sizes[i])
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  if (!isSprinklerOn) return null

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshStandardMaterial
        color="#00f5ff"
        transparent
        opacity={0.65}
        roughness={0.1}
        metalness={0.4}
        emissive="#0088aa"
        emissiveIntensity={0.3}
      />
    </instancedMesh>
  )
}
