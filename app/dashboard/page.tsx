'use client'

import { Suspense, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { useRealtimeSensors } from '@/hooks/useRealtimeSensors'
import { useSensorHistory } from '@/hooks/useSensorHistory'
import { useSensorStore } from '@/store/useSensorStore'
import { useStore } from '@/store/useStore'
import { Dashboard } from '@/components/ui/Dashboard'
import { SoilChart } from '@/components/charts/SoilChart'
import { TempHumChart } from '@/components/charts/TempHumChart'
import { WaterChart } from '@/components/charts/WaterChart'
import { analyzeIrrigation, predictWatering } from '@/lib/gemini'
import type { TimeRange } from '@/lib/types'

const Scene = dynamic(() => import('@/components/three/Scene'), { ssr: false })
const IrrigationScene = dynamic(
  () => import('@/components/three/IrrigationScene').then((m) => ({ default: m.IrrigationScene })),
  { ssr: false }
)

const TIME_TABS: { label: string; value: TimeRange }[] = [
  { label: '1h', value: '1h' },
  { label: '6h', value: '6h' },
  { label: '24h', value: '24h' },
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
]

function AIInsightsPanel() {
  const { plantHealth, wateringPrediction, aiLoading } = useStore()

  const scoreColor =
    !plantHealth ? '#6b7280'
    : plantHealth.status === 'excellent' ? '#22c55e'
    : plantHealth.status === 'good' ? '#84cc16'
    : plantHealth.status === 'warning' ? '#eab308'
    : '#ef4444'

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-4 h-full"
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-xl">🤖</span>
        <h2 className="text-white font-semibold">AI Insights</h2>
        {aiLoading && <span className="text-xs text-cyan-400 animate-pulse ml-auto">Analyzing...</span>}
      </div>

      {/* Health Score */}
      {plantHealth ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Plant Health</span>
            <span className="text-sm font-bold" style={{ color: scoreColor }}>
              {plantHealth.status.toUpperCase()}
            </span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${plantHealth.health_score}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: scoreColor }}
            />
          </div>
          <div className="text-right text-xs mt-1" style={{ color: scoreColor }}>
            {plantHealth.health_score}/100
          </div>

          <div
            className="mt-3 px-3 py-2.5 rounded-xl text-sm text-gray-200"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            <p className="font-medium text-white mb-1">💡 {plantHealth.advice}</p>
            <p className="text-gray-400 text-xs">{plantHealth.details}</p>
          </div>

          {plantHealth.alerts.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {plantHealth.alerts.map((a, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  <span>🚨</span>
                  <span>{a}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="text-gray-500 text-sm text-center py-4">
          {aiLoading ? 'Analyzing sensor data...' : 'No AI data yet'}
        </div>
      )}

      {/* Watering Prediction */}
      {wateringPrediction && (
        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center gap-2 mb-2">
            <span>🔮</span>
            <span className="text-sm font-medium text-white">Watering Predictor</span>
          </div>
          <p className="text-cyan-300 text-sm font-medium">{wateringPrediction.prediction}</p>
          <p className="text-gray-400 text-xs mt-1">{wateringPrediction.recommendation}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-gray-500">Confidence:</span>
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-400 rounded-full"
                style={{ width: `${wateringPrediction.confidence}%` }}
              />
            </div>
            <span className="text-xs text-cyan-400">{wateringPrediction.confidence}%</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  useRealtimeSensors()
  const [timeRange, setTimeRange] = useState<TimeRange>('24h')
  const { history } = useSensorHistory(timeRange)
  const { latest } = useSensorStore()
  const { setPlantHealth, setWateringPrediction, setAiLoading } = useStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Trigger AI analysis when latest reading updates
  useEffect(() => {
    if (!latest) return
    setAiLoading(true)
    Promise.all([
      analyzeIrrigation(latest),
      history.length > 5 ? predictWatering(history, latest) : Promise.resolve(null),
    ])
      .then(([health, prediction]) => {
        if (health) setPlantHealth(health)
        if (prediction) setWateringPrediction(prediction)
      })
      .finally(() => setAiLoading(false))
  // Only re-run when latest changes (not history or setters)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest?.id])

  return (
    <div
      className="min-h-screen px-4 sm:px-6 pb-12"
      style={{ background: 'linear-gradient(180deg, #0a0a0f 0%, #0d1528 100%)' }}
    >
      {/* 3D Scene */}
      {mounted && (
        <div className="w-full rounded-2xl overflow-hidden mb-6" style={{ height: 'clamp(260px, 45vw, 55vh)' }}>
          <Suspense fallback={
            <div className="w-full h-full flex items-center justify-center text-gray-500 bg-surface rounded-2xl">
              Loading 3D scene...
            </div>
          }>
            <Scene camera={{ position: [0, 7, 15], fov: 58 }}>
              <IrrigationScene />
            </Scene>
          </Suspense>
        </div>
      )}

      {/* Sensor cards */}
      <Dashboard />

      {/* AI insights + charts */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Charts */}
        <div className="xl:col-span-3 space-y-6">
          {/* Time range tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-400 mr-2">Range:</span>
            {TIME_TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTimeRange(t.value)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                  timeRange === t.value
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {t.label}
              </button>
            ))}

            <span className="ml-auto text-xs text-gray-500">
              {history.length} readings
            </span>
          </div>

          <div
            className="rounded-2xl p-5 space-y-8"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            {history.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <div className="text-4xl mb-3">📡</div>
                <p>No sensor data found for this time range.</p>
                <p className="text-xs mt-2">Make sure your ESP32 is sending data.</p>
              </div>
            ) : (
              <>
                <SoilChart data={history} />
                <div className="border-t border-white/5 pt-8">
                  <WaterChart data={history} />
                </div>
                <div className="border-t border-white/5 pt-8">
                  <TempHumChart data={history} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* AI Insights */}
        <div className="xl:col-span-1">
          <AIInsightsPanel />
        </div>
      </div>
    </div>
  )
}
