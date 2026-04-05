'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRealtimeSensors } from '@/hooks/useRealtimeSensors'
import { useSensorHistory } from '@/hooks/useSensorHistory'
import { useSensorStore } from '@/store/useSensorStore'
import { getDailySummary } from '@/lib/supabase'
import { SoilChart } from '@/components/charts/SoilChart'
import { TempHumChart } from '@/components/charts/TempHumChart'
import { WaterChart } from '@/components/charts/WaterChart'
import { predictWatering } from '@/lib/gemini'
import { useStore } from '@/store/useStore'
import type { TimeRange } from '@/lib/types'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const TIME_TABS: { label: string; value: TimeRange }[] = [
  { label: '1h', value: '1h' },
  { label: '6h', value: '6h' },
  { label: '24h', value: '24h' },
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
]

type DailySummary = {
  date: string
  avg_soil_moisture: number | null
  avg_water_level: number | null
  avg_temperature: number | null
  avg_humidity: number | null
  avg_light_percentage: number | null
}

export default function AnalyticsPage() {
  useRealtimeSensors()
  const [timeRange, setTimeRange] = useState<TimeRange>('24h')
  const { history, refetch } = useSensorHistory(timeRange)
  const { latest } = useSensorStore()
  const { wateringPrediction, setWateringPrediction, setAiLoading } = useStore()
  const [dailySummary, setDailySummary] = useState<DailySummary[]>([])

  useEffect(() => {
    getDailySummary(30).then((data) => setDailySummary(data as DailySummary[]))
  }, [])

  useEffect(() => {
    if (!latest || history.length < 5) return
    setAiLoading(true)
    predictWatering(history, latest)
      .then((pred) => pred && setWateringPrediction(pred))
      .finally(() => setAiLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest?.id])

  // Tail stats from history
  const lastReading = history[history.length - 1]
  const firstReading = history[0]
  const soilTrend = lastReading && firstReading && lastReading.soil_moisture != null && firstReading.soil_moisture != null
    ? lastReading.soil_moisture - firstReading.soil_moisture
    : null

  const avgSoil = history.length
    ? history.reduce((a, r) => a + (r.soil_moisture ?? 0), 0) / history.length
    : null

  return (
    <div
      className="min-h-screen px-3 sm:px-6 pb-12"
      style={{ background: 'linear-gradient(180deg, #0a0a0f 0%, #0a1a0f 100%)' }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="pt-8 pb-6"
      >
        <h1 className="text-3xl font-bold text-white mb-1">📈 Analytics</h1>
        <p className="text-gray-400">Historical sensor data &amp; AI predictions</p>
      </motion.div>

      {/* Stats summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Avg Soil Moisture', value: avgSoil != null ? `${avgSoil.toFixed(1)}%` : '--', icon: '🌱', color: 'text-green-400' },
          { label: 'Soil Trend', value: soilTrend != null ? `${soilTrend > 0 ? '+' : ''}${soilTrend.toFixed(1)}%` : '--', icon: soilTrend != null && soilTrend > 0 ? '📈' : '📉', color: soilTrend != null && soilTrend > 0 ? 'text-green-400' : 'text-red-400' },
          { label: 'Total Readings', value: history.length.toString(), icon: '📊', color: 'text-cyan-400' },
          { label: 'Latest Sprinkler', value: latest?.sprinkler_status === true ? 'ON' : latest?.sprinkler_status === false ? 'OFF' : '--', icon: '🚿', color: latest?.sprinkler_status ? 'text-blue-400' : 'text-gray-400' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* AI Watering Prediction */}
      {wateringPrediction && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 rounded-2xl p-5"
          style={{
            background: 'linear-gradient(135deg, rgba(0,245,255,0.1), rgba(34,197,94,0.1))',
            border: '1px solid rgba(0,245,255,0.2)',
          }}
        >
          <div className="flex items-start gap-3">
            <span className="text-3xl">🔮</span>
            <div className="flex-1">
              <p className="text-white font-semibold">{wateringPrediction.prediction}</p>
              <p className="text-gray-400 text-sm mt-1">{wateringPrediction.recommendation}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  wateringPrediction.trend === 'drying_fast'
                    ? 'bg-red-500/20 text-red-300'
                    : wateringPrediction.trend === 'drying_slow'
                    ? 'bg-yellow-500/20 text-yellow-300'
                    : wateringPrediction.trend === 'moistening'
                    ? 'bg-green-500/20 text-green-300'
                    : 'bg-gray-500/20 text-gray-300'
                }`}>
                  {wateringPrediction.trend.replace('_', ' ')}
                </span>
                <span className="text-xs text-gray-500">
                  {wateringPrediction.confidence}% confidence
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Time range filter */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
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
        <button
          onClick={refetch}
          className="ml-auto text-xs text-gray-400 hover:text-white px-3 py-1 rounded-lg hover:bg-white/5 transition-all"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Charts */}
      <div
        className="rounded-2xl p-5 space-y-8 mb-6"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {history.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-4xl mb-3">📡</div>
            <p>No sensor data found for this time range.</p>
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

      {/* Daily summary bar chart */}
      {dailySummary.length > 0 && (
        <div
          className="rounded-2xl p-5"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="text-base">📅</span>
            <span className="text-sm font-semibold text-white">30-Day Daily Averages</span>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailySummary.map((d) => ({
                  date: d.date.slice(5),
                  Soil: d.avg_soil_moisture?.toFixed(1),
                  Water: d.avg_water_level?.toFixed(1),
                  Temp: d.avg_temperature?.toFixed(1),
                }))}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,15,25,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} formatter={(v) => <span style={{ color: '#9ca3af' }}>{v}</span>} />
                <Bar dataKey="Soil" fill="#22c55e" radius={[3, 3, 0, 0]} opacity={0.8} />
                <Bar dataKey="Water" fill="#00f5ff" radius={[3, 3, 0, 0]} opacity={0.8} />
                <Bar dataKey="Temp" fill="#ef4444" radius={[3, 3, 0, 0]} opacity={0.7} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
