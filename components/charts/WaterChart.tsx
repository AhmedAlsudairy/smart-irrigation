'use client'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import type { SensorReading } from '@/lib/types'

interface WaterChartProps {
  data: SensorReading[]
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{value: number}>; label?: string }) => {
  if (!active || !payload?.length) return null
  return (
    <div
      className="px-3 py-2 rounded-xl text-sm"
      style={{
        background: 'rgba(15,15,25,0.9)',
        border: '1px solid rgba(0,245,255,0.3)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      <p className="text-cyan-400 font-bold">{payload[0]?.value?.toFixed(1)}%</p>
    </div>
  )
}

export function WaterChart({ data }: WaterChartProps) {
  const chartData = data.map((r) => ({
    time: format(parseISO(r.created_at), 'HH:mm'),
    value: r.water_level,
  }))

  return (
    <div className="w-full h-64">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-base">💧</span>
        <span className="text-sm font-semibold text-white">Water Tank Level</span>
        <span className="ml-auto text-xs text-gray-400">
          Current: {data[data.length - 1]?.water_level ?? '--'}%
        </span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="waterGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00f5ff" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#00f5ff" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="time"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="4 2" label={{ value: 'Low', fill: '#ef4444', fontSize: 10 }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#00f5ff"
            strokeWidth={2}
            fill="url(#waterGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#00f5ff', strokeWidth: 0 }}
            connectNulls
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
