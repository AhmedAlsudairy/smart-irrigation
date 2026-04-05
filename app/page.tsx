'use client'

import { Suspense, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useSensorStore } from '@/store/useSensorStore'
import { useRealtimeSensors } from '@/hooks/useRealtimeSensors'
import { LoadingScreen } from '@/components/ui/LoadingScreen'

// Dynamically import 3D scene to avoid SSR issues
const Scene = dynamic(() => import('@/components/three/Scene'), { ssr: false })
const IrrigationScene = dynamic(
  () => import('@/components/three/IrrigationScene').then((m) => ({ default: m.IrrigationScene })),
  { ssr: false }
)

function HeroStats() {
  const { latest } = useSensorStore()

  const stats = [
    { label: 'Soil Moisture', value: latest?.soil_moisture != null ? `${latest.soil_moisture}%` : '--', icon: '🌱', color: 'text-green-400' },
    { label: 'Water Level', value: latest?.water_level != null ? `${latest.water_level}%` : '--', icon: '💧', color: 'text-cyan-400' },
    { label: 'Temperature', value: latest?.temperature != null ? `${latest.temperature.toFixed(1)}°C` : '--', icon: '🌡️', color: 'text-orange-400' },
    { label: 'Sprinkler', value: latest?.sprinkler_status === true ? 'ON' : latest?.sprinkler_status === false ? 'OFF' : '--', icon: '🚿', color: latest?.sprinkler_status ? 'text-blue-400' : 'text-gray-400' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 max-w-3xl mx-auto">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 + i * 0.1 }}
          className="glass rounded-2xl p-4 text-center"
        >
          <div className="text-2xl mb-1">{s.icon}</div>
          <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
          <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
        </motion.div>
      ))}
    </div>
  )
}

export default function HomePage() {
  useRealtimeSensors()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setMounted(true)
    const t = setTimeout(() => setLoading(false), 1800)
    return () => clearTimeout(t)
  }, [])

  if (loading) return <LoadingScreen />

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0a0a0f 0%, #0d1528 60%, #0a0a0f 100%)' }}
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Hero text */}
      <div className="relative z-10 text-center pt-16 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm font-medium"
          style={{ background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.25)' }}
        >
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-cyan-300">Live ESP32 Data Connected</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-7xl font-bold text-white mb-4 leading-tight"
        >
          Smart{' '}
          <span className="gradient-text text-glow-cyan">Irrigation</span>
          <br />
          <span className="text-3xl sm:text-5xl text-gray-300 font-normal">3D Dashboard</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-gray-400 text-lg max-w-2xl mx-auto"
        >
          Real-time 3D visualization of your ESP32 irrigation system, powered by Gemini AI.
          Watch your farm come alive.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mt-8"
        >
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-xl font-semibold text-black bg-gradient-to-r from-green-400 to-cyan-400 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 hover:scale-105"
          >
            Open Dashboard →
          </Link>

        </motion.div>

        <HeroStats />
      </div>

      {/* 3D Scene */}
      {mounted && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="relative z-10 w-full mt-8"
          style={{ height: 'clamp(280px, 45vw, 55vh)' }}
        >
          <Suspense fallback={null}>
            <Scene camera={{ position: [0, 6, 14], fov: 55 }}>
              <IrrigationScene />
            </Scene>
          </Suspense>
        </motion.div>
      )}

      {/* Feature cards */}
      <div className="relative z-10 px-6 py-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: '🌱',
              title: 'Live 3D Farm',
              desc: 'Plants wilt and thrive in real-time based on your actual soil sensor data.',
              color: 'from-green-500/20 to-green-500/5',
              border: 'border-green-500/30',
            },
            {
              icon: '🤖',
              title: 'AI Plant Doctor',
              desc: 'Ask Gemini AI about plant health, watering schedules, and get smart predictions.',
              color: 'from-cyan-500/20 to-cyan-500/5',
              border: 'border-cyan-500/30',
            },
            {
              icon: '📊',
              title: 'Real-Time Analytics',
              desc: '24h/7d/30d historical charts for all sensors with trend analysis and alerts.',
              color: 'from-blue-500/20 to-blue-500/5',
              border: 'border-blue-500/30',
            },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-6 bg-gradient-to-br ${f.color} border ${f.border}`}
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
