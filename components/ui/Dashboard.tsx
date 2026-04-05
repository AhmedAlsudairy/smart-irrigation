'use client'

import { SensorCard } from './SensorCard'
import { useSensorStore } from '@/store/useSensorStore'
import { motion, AnimatePresence } from 'framer-motion'

export function Dashboard() {
  const { latest, alerts, dismissAlert } = useSensorStore()

  return (
    <section className="w-full space-y-6">
      {/* Alert banner */}
      <AnimatePresence>
        {alerts.slice(-3).map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`rounded-xl px-4 py-3 flex items-center justify-between ${
              alert.type === 'critical'
                ? 'bg-red-500/20 border border-red-500/40'
                : 'bg-yellow-500/20 border border-yellow-500/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <span>{alert.type === 'critical' ? '🚨' : '⚠️'}</span>
              <span className={`text-sm font-medium ${alert.type === 'critical' ? 'text-red-300' : 'text-yellow-300'}`}>
                {alert.message}
              </span>
            </div>
            <button
              onClick={() => dismissAlert(alert.id)}
              className="text-gray-400 hover:text-white ml-4 transition-colors"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Sensor grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <SensorCard
          label="Soil Moisture"
          value={latest?.soil_moisture ?? null}
          unit="%"
          icon="🌱"
          min={0}
          max={100}
          criticalBelow={15}
          warningBelow={30}
          delay={0}
        />
        <SensorCard
          label="Water Level"
          value={latest?.water_level ?? null}
          unit="%"
          icon="💧"
          min={0}
          max={100}
          criticalBelow={10}
          warningBelow={20}
          delay={0.05}
        />
        <SensorCard
          label="Light"
          value={latest?.light_percentage ?? null}
          unit="%"
          icon="☀️"
          min={0}
          max={100}
          delay={0.1}
        />
        <SensorCard
          label="Temperature"
          value={latest?.temperature ?? null}
          unit="°C"
          icon="🌡️"
          min={-10}
          max={60}
          warningAbove={35}
          criticalAbove={40}
          delay={0.15}
        />
        <SensorCard
          label="Humidity"
          value={latest?.humidity ?? null}
          unit="%"
          icon="💨"
          min={0}
          max={100}
          delay={0.2}
        />
        <SensorCard
          label="Sprinkler"
          value={null}
          unit=""
          icon="🚿"
          isBoolean
          boolValue={latest?.sprinkler_status ?? null}
          delay={0.25}
        />
      </div>
    </section>
  )
}
