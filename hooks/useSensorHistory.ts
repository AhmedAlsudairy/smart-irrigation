'use client'

import { useEffect, useCallback } from 'react'
import { getSensorHistory } from '@/lib/supabase'
import { useSensorStore } from '@/store/useSensorStore'
import type { TimeRange } from '@/lib/types'

const HOURS_MAP: Record<TimeRange, number> = {
  '1h': 1,
  '6h': 6,
  '24h': 24,
  '7d': 168,
  '30d': 720,
}

export function useSensorHistory(timeRange: TimeRange = '24h') {
  const { setHistory, history } = useSensorStore()

  const fetchHistory = useCallback(async () => {
    const hours = HOURS_MAP[timeRange]
    const data = await getSensorHistory(hours)
    setHistory(data)
  }, [timeRange, setHistory])

  useEffect(() => {
    fetchHistory()
    // Refresh history every 5 minutes
    const interval = setInterval(fetchHistory, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchHistory])

  return { history, refetch: fetchHistory }
}
