import { createClient } from '@supabase/supabase-js'
import type { SensorReading } from './types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

export async function getLatestReading(): Promise<SensorReading | null> {
  const { data, error } = await supabase
    .from('sensor_readings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error) {
    console.error('Error fetching latest reading:', error)
    return null
  }
  return data
}

export async function getSensorHistory(hours: number = 24): Promise<SensorReading[]> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('sensor_readings')
    .select('*')
    .gte('created_at', since)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching sensor history:', error)
    return []
  }
  return data || []
}

type DailyRow = {
  created_at: string
  soil_moisture: number | null
  water_level: number | null
  temperature: number | null
  humidity: number | null
  light_percentage: number | null
}

export async function getDailySummary(days: number = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('sensor_readings')
    .select('created_at, soil_moisture, water_level, temperature, humidity, light_percentage')
    .gte('created_at', since)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching daily summary:', error)
    return []
  }

  // Group by day and compute averages
  const grouped: Record<string, DailyRow[]> = {}
  for (const row of data || []) {
    const day = row.created_at.slice(0, 10)
    if (!grouped[day]) grouped[day] = []
    grouped[day].push(row as DailyRow)
  }

  return Object.entries(grouped).map(([date, readings]) => {
    const avg = (key: keyof DailyRow) => {
      const vals = readings.map((r) => r[key] as number | null).filter((v) => v !== null) as number[]
      return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
    }
    return {
      date,
      avg_soil_moisture: avg('soil_moisture'),
      avg_water_level: avg('water_level'),
      avg_temperature: avg('temperature'),
      avg_humidity: avg('humidity'),
      avg_light_percentage: avg('light_percentage'),
    }
  })
}

export function subscribeToSensors(
  callback: (data: SensorReading) => void,
  onStatus?: (status: string) => void
) {
  return supabase
    .channel('sensor_readings_live')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'sensor_readings' },
      (payload) => callback(payload.new as SensorReading)
    )
    .subscribe((status) => {
      if (onStatus) onStatus(status)
    })
}
