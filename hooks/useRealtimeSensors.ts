'use client'

import { useEffect, useRef } from 'react'
import { subscribeToSensors, getLatestReading } from '@/lib/supabase'
import { useSensorStore } from '@/store/useSensorStore'
import type { RealtimeChannel } from '@supabase/supabase-js'

export function useRealtimeSensors() {
  const { setLatest, setConnected } = useSensorStore()
  const channelRef = useRef<RealtimeChannel | null>(null)
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    // Fetch the most recent reading immediately on mount
    getLatestReading().then((reading) => {
      if (reading) setLatest(reading)
    })

    const connect = () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe()
      }

      channelRef.current = subscribeToSensors(
        (reading) => {
          setLatest(reading)
        },
        (status) => {
          if (status === 'SUBSCRIBED') {
            setConnected(true)
          } else if (
            status === 'CLOSED' ||
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT'
          ) {
            setConnected(false)
            if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current)
            reconnectTimerRef.current = setTimeout(connect, 5000)
          }
        }
      )
    }

    connect()

    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current)
      channelRef.current?.unsubscribe()
    }
  }, [setLatest, setConnected])
}
