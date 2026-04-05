'use client'

import { motion } from 'framer-motion'

export function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)' }}
    >
      {/* Animated icon */}
      <motion.div
        animate={{
          rotate: [0, 360],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="relative w-24 h-24 mb-8"
      >
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/30" />
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-t-2 border-cyan-400"
        />
        <div className="absolute inset-0 flex items-center justify-center text-4xl">
          🌱
        </div>
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-bold text-white mb-2"
      >
        IrriAI
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-cyan-400 text-sm"
      >
        Connecting to live sensors...
      </motion.p>

      {/* Progress bar */}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: '200px' }}
        transition={{ duration: 2, ease: 'easeInOut' }}
        className="mt-6 h-0.5 bg-gradient-to-r from-green-400 to-cyan-400 rounded-full"
      />
    </div>
  )
}
