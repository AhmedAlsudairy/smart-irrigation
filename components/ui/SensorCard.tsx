'use client'

import { motion } from 'framer-motion'

interface SensorCardProps {
  label: string
  value: number | null
  unit: string
  icon: string
  min?: number
  max?: number
  criticalBelow?: number
  warningBelow?: number
  criticalAbove?: number
  warningAbove?: number
  isBoolean?: boolean
  boolValue?: boolean | null
  delay?: number
}

function getStatusColor(
  value: number | null,
  criticalBelow?: number,
  warningBelow?: number,
  criticalAbove?: number,
  warningAbove?: number
): { ring: string; text: string; bg: string } {
  if (value === null) return { ring: 'border-gray-600', text: 'text-gray-400', bg: 'bg-gray-500/20' }
  if (criticalBelow !== undefined && value < criticalBelow) return { ring: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/20' }
  if (warningBelow !== undefined && value < warningBelow) return { ring: 'border-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/20' }
  if (criticalAbove !== undefined && value > criticalAbove) return { ring: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/20' }
  if (warningAbove !== undefined && value > warningAbove) return { ring: 'border-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/20' }
  return { ring: 'border-green-500', text: 'text-green-400', bg: 'bg-green-500/20' }
}

export function SensorCard({
  label,
  value,
  unit,
  icon,
  min = 0,
  max = 100,
  criticalBelow,
  warningBelow,
  criticalAbove,
  warningAbove,
  isBoolean = false,
  boolValue = null,
  delay = 0,
}: SensorCardProps) {
  const status = isBoolean
    ? { ring: boolValue ? 'border-cyan-500' : 'border-gray-600', text: boolValue ? 'text-cyan-400' : 'text-gray-400', bg: boolValue ? 'bg-cyan-500/20' : 'bg-gray-600/20' }
    : getStatusColor(value, criticalBelow, warningBelow, criticalAbove, warningAbove)

  const percentage = value !== null ? Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100) : 0
  const circumference = 2 * Math.PI * 30
  const strokeDashoffset = circumference * (1 - percentage / 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`relative rounded-2xl border ${status.ring} p-4 flex flex-col items-center gap-3 cursor-default group transition-all duration-300 hover:scale-[1.02]`}
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      }}
    >
      {/* Icon */}
      <div className={`text-2xl p-2 rounded-xl ${status.bg}`}>{icon}</div>

      {/* Gauge ring */}
      {!isBoolean && (
        <div className="relative w-20 h-20 flex items-center justify-center">
          <svg width="80" height="80" className="-rotate-90">
            <circle
              cx="40" cy="40" r="30"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="5"
            />
            <motion.circle
              cx="40" cy="40" r="30"
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              style={{
                stroke: status.ring.replace('border-', '').includes('green')
                  ? '#22c55e'
                  : status.ring.includes('yellow')
                  ? '#eab308'
                  : status.ring.includes('cyan')
                  ? '#06b6d4'
                  : '#ef4444',
                strokeDasharray: circumference,
              }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-sm font-bold ${status.text}`}>
              {value !== null ? Math.round(value) : '--'}
            </span>
          </div>
        </div>
      )}

      {/* Boolean indicator */}
      {isBoolean && (
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${status.bg} border ${status.ring}`}>
          <span className="text-2xl">{boolValue ? '💧' : '⭕'}</span>
        </div>
      )}

      {/* Label + value */}
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">{label}</p>
        <p className={`text-lg font-bold ${status.text}`}>
          {isBoolean
            ? (boolValue === null ? '--' : boolValue ? 'ON' : 'OFF')
            : value !== null
            ? `${Number(value).toFixed(unit === '°C' ? 1 : 0)}${unit}`
            : 'No data'}
        </p>
      </div>

      {/* Warning badge */}
      {!isBoolean && value !== null && criticalBelow !== undefined && value < criticalBelow && (
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-xs font-bold text-white"
        >
          !
        </motion.div>
      )}
    </motion.div>
  )
}
