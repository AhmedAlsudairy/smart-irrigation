'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useSensorStore } from '@/store/useSensorStore'
import { formatDistanceToNow } from 'date-fns'

export function LiveIndicator() {
  const { isConnected, lastUpdated } = useSensorStore()

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5">
      <div className="relative flex items-center justify-center">
        <AnimatePresence mode="wait">
          {isConnected ? (
            <motion.div
              key="connected"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="relative"
            >
              {/* Pulsing ring */}
              <motion.div
                animate={{ scale: [1, 2], opacity: [0.8, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-green-400"
              />
              <div className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-lg shadow-green-400/50" />
            </motion.div>
          ) : (
            <motion.div
              key="disconnected"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-lg shadow-red-500/50"
            />
          )}
        </AnimatePresence>
      </div>
      <span className="text-xs font-medium text-gray-400">
        {isConnected ? (
          lastUpdated
            ? `${formatDistanceToNow(lastUpdated, { addSuffix: true })}`
            : 'Live'
        ) : (
          'Offline'
        )}
      </span>
    </div>
  )
}
