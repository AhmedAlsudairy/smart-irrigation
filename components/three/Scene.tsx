'use client'

import { Suspense, useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, AdaptiveDpr, AdaptiveEvents } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Environment } from './Environment'

interface SceneProps {
  children?: React.ReactNode
  enableOrbit?: boolean
  enablePostProcessing?: boolean
  camera?: { position: [number, number, number]; fov: number }
  className?: string
}

export default function Scene({
  children,
  enableOrbit = true,
  enablePostProcessing = true,
  camera = { position: [0, 5, 12], fov: 60 },
  className = '',
}: SceneProps) {
  const [interacted, setInteracted] = useState(false)
  const onPointerDown = useCallback(() => setInteracted(true), [])

  return (
    <div className={`w-full h-full relative ${className}`} onPointerDown={onPointerDown}>
      {/* Drag / zoom hint — fades after first touch */}
      {!interacted && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-xs text-gray-300 select-none animate-pulse">
          <span>⊕</span>
          <span>Drag to explore · Scroll to zoom</span>
        </div>
      )}

      <Canvas
        camera={camera}
        shadows="soft"
        dpr={[0.75, 1.5]}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
        }}
        performance={{ min: 0.5 }}
        style={{ background: 'transparent' }}
      >
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />

        <Suspense fallback={null}>
          <Environment />
          {children}

          {enablePostProcessing && (
            <EffectComposer multisampling={0}>
              <Bloom
                luminanceThreshold={0.8}
                luminanceSmoothing={0.9}
                intensity={0.5}
                mipmapBlur
              />
              <Vignette eskil={false} offset={0.1} darkness={0.35} />
            </EffectComposer>
          )}
        </Suspense>

        {enableOrbit && (
          <OrbitControls
            enablePan={false}
            enableZoom
            minDistance={6}
            maxDistance={22}
            enableDamping
            dampingFactor={0.06}
            autoRotate
            autoRotateSpeed={0.3}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 6}
          />
        )}
      </Canvas>
    </div>
  )
}
