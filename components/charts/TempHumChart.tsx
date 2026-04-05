'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import type { SensorReading } from '@/lib/types'

interface TempHumChartProps {
  data: SensorReading[]
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{value: number; name: string; color: string}>; label?: string }) => {
  if (!active || !payload?.length) return null
  return (
    <div
      className="px-3 py-2 rounded-xl text-sm"
      style={{
        background: 'rgba(15,15,25,0.9)',
        border: '1px solid rgba(0,245,255,0.2)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <p className="text-gray-400 text-xs mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="font-bold" style={{ color: p.color }}>
          {p.name}: {p.value?.toFixed(1)}{p.name === 'Temp' ? '°C' : '%'}
        </p>
      ))}
    </div>
  )
}

export function TempHumChart({ data }: TempHumChartProps) {
  const chartData = data.map((r) => ({
    time: format(parseISO(r.created_at), 'HH:mm'),
    Temp: r.temperature,
    Humidity: r.humidity,
  }))

  return (
    <div className="w-full h-64">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-base">🌡️</span>
        <span className="text-sm font-semibold text-white">Temperature &amp; Humidity</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="time"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            yAxisId="temp"
            orientation="left"
            domain={[-10, 60]}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="hum"
            orientation="right"
            domain={[0, 100]}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            formatter={(value) => <span style={{ color: '#9ca3af' }}>{value}</span>}
          />
          <Line
            yAxisId="temp"
            type="monotone"
            dataKey="Temp"
            stroke="#ef4444"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
            connectNulls
          />
          <Line
            yAxisId="hum"
            type="monotone"
            dataKey="Humidity"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
