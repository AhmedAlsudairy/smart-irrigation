import { create } from 'zustand'
import type { SensorReading, AlertItem } from '@/lib/types'

function generateAlerts(reading: SensorReading): AlertItem[] {
  const alerts: AlertItem[] = []
  const now = new Date()

  if (reading.soil_moisture !== null && reading.soil_moisture < 30) {
    alerts.push({
      id: `soil-${Date.now()}`,
      type: reading.soil_moisture < 15 ? 'critical' : 'warning',
      message: `Soil moisture critically low: ${reading.soil_moisture}%`,
      sensor: 'soil_moisture',
      value: reading.soil_moisture,
      timestamp: now,
    })
  }

  if (reading.water_level !== null && reading.water_level < 20) {
    alerts.push({
      id: `water-${Date.now()}`,
      type: reading.water_level < 10 ? 'critical' : 'warning',
      message: `Water tank level low: ${reading.water_level}%`,
      sensor: 'water_level',
      value: reading.water_level,
      timestamp: now,
    })
  }

  if (reading.temperature !== null && reading.temperature > 40) {
    alerts.push({
      id: `temp-${Date.now()}`,
      type: 'warning',
      message: `High temperature detected: ${reading.temperature.toFixed(1)}°C`,
      sensor: 'temperature',
      value: reading.temperature,
      timestamp: now,
    })
  }

  return alerts
}

interface SensorState {
  latest: SensorReading | null
  history: SensorReading[]
  alerts: AlertItem[]
  isConnected: boolean
  lastUpdated: Date | null

  setLatest: (reading: SensorReading) => void
  setHistory: (readings: SensorReading[]) => void
  setConnected: (v: boolean) => void
  clearAlerts: () => void
  dismissAlert: (id: string) => void
}

export const useSensorStore = create<SensorState>((set) => ({
  latest: null,
  history: [],
  alerts: [],
  isConnected: false,
  lastUpdated: null,

  setLatest: (reading) =>
    set((state) => ({
      latest: reading,
      lastUpdated: new Date(),
      isConnected: true,
      alerts: [
        // Keep only recent alerts (last 10) + new ones
        ...state.alerts.slice(-9),
        ...generateAlerts(reading),
      ],
    })),

  setHistory: (readings) => set({ history: readings }),

  setConnected: (v) => set({ isConnected: v }),

  clearAlerts: () => set({ alerts: [] }),

  dismissAlert: (id) =>
    set((state) => ({ alerts: state.alerts.filter((a) => a.id !== id) })),
}))
