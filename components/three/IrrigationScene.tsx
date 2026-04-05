'use client'

import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useSensorStore } from '@/store/useSensorStore'
import { PlantModel } from './PlantModel'
import { WaterTank } from './WaterTank'
import { Particles } from './Particles'
import { SunLight } from './SunLight'

// Ground plane — flat, no subdivisions needed
function GroundPlane() {
  const { latest } = useSensorStore()

  const groundColor = useMemo(() => {
    const temp = latest?.temperature ?? 22
    const cold = new THREE.Color('#3b82f6')
    const mild = new THREE.Color('#4ade80')
    const hot = new THREE.Color('#ef4444')
    if (temp < 20) return cold.clone().lerp(mild, Math.max(0, temp / 20))
    return mild.clone().lerp(hot, Math.min(1, (temp - 20) / 30))
  }, [latest?.temperature])

  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color={groundColor} roughness={0.9} metalness={0.0} />
    </mesh>
  )
}

// Instanced fence posts — 1 draw call instead of 24
function FenceRow() {
  const positions = useMemo<[number, number, number][]>(
    () => [
      ...Array.from({ length: 7 }, (_, i) => [-5 + i * 1.67, 0.5, -5] as [number, number, number]),
      ...Array.from({ length: 7 }, (_, i) => [-5 + i * 1.67, 0.5, 5] as [number, number, number]),
      ...Array.from({ length: 5 }, (_, i) => [-5, 0.5, -3.5 + i * 1.75] as [number, number, number]),
      ...Array.from({ length: 5 }, (_, i) => [5, 0.5, -3.5 + i * 1.75] as [number, number, number]),
    ],
    []
  )

  const meshRef = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    if (!meshRef.current) return
    const dummy = new THREE.Object3D()
    positions.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [positions])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, positions.length]}>
      <boxGeometry args={[0.1, 1.0, 0.1]} />
      <meshStandardMaterial color="#8b6914" roughness={0.9} />
    </instancedMesh>
  )
}

// Sprinkler head
function Sprinkler({ position }: { position: [number, number, number] }) {
  const { latest } = useSensorStore()
  const isOn = latest?.sprinkler_status ?? false
  const spinRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (spinRef.current && isOn) {
      spinRef.current.rotation.y += 0.05
    }
  })

  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 6]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh ref={spinRef} position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.12, 6]} />
        <meshStandardMaterial
          color={isOn ? '#00f5ff' : '#475569'}
          metalness={0.6}
          roughness={0.3}
          emissive={isOn ? '#00f5ff' : '#000000'}
          emissiveIntensity={isOn ? 0.5 : 0}
        />
      </mesh>
      {isOn && <pointLight color="#00f5ff" intensity={1.2} distance={3} position={[0, 1, 0]} />}
      <Html position={[0, 1.7, 0]} center distanceFactor={12}>
        <div
          className={`px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap pointer-events-none border ${
            isOn
              ? 'bg-cyan-900/80 text-cyan-300 border-cyan-500/50'
              : 'bg-gray-900/70 text-gray-400 border-gray-600/30'
          }`}
        >
          🚿 {isOn ? 'ON' : 'OFF'}
        </div>
      </Html>
    </group>
  )
}

// Floating 3D sensor HUD labels
function SceneHUD() {
  const { latest } = useSensorStore()
  const moisture = latest?.soil_moisture
  const temp = latest?.temperature
  const light = latest?.light_percentage

  return (
    <>
      <Html position={[0, 3, 0]} center distanceFactor={16}>
        <div className="px-3 py-1 rounded-xl text-sm font-bold pointer-events-none bg-green-950/80 text-green-300 border border-green-500/30 whitespace-nowrap backdrop-blur-sm shadow-lg">
          🌱 {moisture != null ? `${moisture}%` : '--'} Soil
        </div>
      </Html>
      {temp != null && (
        <Html position={[-3.5, 3, 0]} center distanceFactor={16}>
          <div className="px-3 py-1 rounded-xl text-sm font-bold pointer-events-none bg-orange-950/80 text-orange-300 border border-orange-500/30 whitespace-nowrap backdrop-blur-sm shadow-lg">
            🌡️ {temp.toFixed(1)}°C
          </div>
        </Html>
      )}
      {light != null && (
        <Html position={[3.5, 3, 0]} center distanceFactor={16}>
          <div className="px-3 py-1 rounded-xl text-sm font-bold pointer-events-none bg-yellow-950/80 text-yellow-300 border border-yellow-500/30 whitespace-nowrap backdrop-blur-sm shadow-lg">
            ☀️ {light}% Light
          </div>
        </Html>
      )}
    </>
  )
}

export function IrrigationScene() {
  const plantPositions = useMemo<[number, number, number][]>(
    () => [
      [-3, 0, -2], [-1.5, 0, -2.5], [0, 0, -3], [1.5, 0, -2.5], [3, 0, -2],
      [-2.5, 0, 0], [-1, 0, -0.5], [1, 0, -0.5], [2.5, 0, 0],
      [-2, 0, 2], [0, 0, 2.5],
    ],
    []
  )

  // Stable scales — NOT re-randomized on every sensor update
  const plantScales = useMemo(
    () => plantPositions.map(() => 0.9 + Math.random() * 0.3),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return (
    <group>
      <SunLight />
      <GroundPlane />
      <Particles />
      <SceneHUD />

      {/* Dirt path */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[4.5, 0.01, 0]}>
        <planeGeometry args={[2, 12]} />
        <meshStandardMaterial color="#c4a47c" roughness={1} />
      </mesh>

      {/* Plants */}
      {plantPositions.map((pos, i) => (
        <PlantModel key={i} position={pos} scale={plantScales[i]} index={i} />
      ))}

      {/* Water tank */}
      <WaterTank position={[7, 1.35, 0]} />

      {/* Sprinklers */}
      <Sprinkler position={[-2, 0, -1]} />
      <Sprinkler position={[1.5, 0, 1]} />

      {/* Fence — instanced */}
      <FenceRow />

      {/* Barn/shed */}
      <group position={[-6, 0, -4]}>
        <mesh castShadow position={[0, 1, 0]}>
          <boxGeometry args={[2.5, 2, 2]} />
          <meshStandardMaterial color="#7c3f2a" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, 2.6, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.8, 1.2, 4]} />
          <meshStandardMaterial color="#5a2d0c" roughness={0.95} />
        </mesh>
      </group>

      {/* Rocky decorations */}
      {([[-4.5, 0.2, 3], [5, 0.2, -3.5], [-5, 0.2, 1]] as [number, number, number][]).map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color="#94a3b8" roughness={1} />
          </mesh>
        )
      )}
    </group>
  )
}
