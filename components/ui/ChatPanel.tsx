'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store/useStore'
import { useSensorStore } from '@/store/useSensorStore'
import { chatWithAI } from '@/lib/gemini'
import type { ChatMessage } from '@/lib/types'
import { format } from 'date-fns'

export function ChatPanel() {
  const { chatOpen, setChatOpen, chatMessages, addMessage, aiLoading, setAiLoading } = useStore()
  const { latest } = useSensorStore()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatOpen])

  const handleSend = async () => {
    const trimmed = input.trim()
    if (!trimmed || aiLoading) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
      sensorData: latest ?? undefined,
    }
    addMessage(userMsg)
    setInput('')
    setAiLoading(true)

    try {
      const reply = await chatWithAI(trimmed, latest)
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      }
      addMessage(aiMsg)
    } finally {
      setAiLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <AnimatePresence>
      {chatOpen && (
        <motion.div
          key="chat-panel"
          initial={{ opacity: 0, x: 60, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 60, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-4 right-2 left-2 sm:left-auto sm:right-6 sm:bottom-6 z-50 sm:w-96 flex flex-col rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(15,15,25,0.92)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,245,255,0.2)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,245,255,0.08)',
            maxHeight: '70vh',
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center text-xs">
                🤖
              </div>
              <div>
                <p className="text-white font-semibold text-sm">AI Plant Doctor</p>
                <p className="text-xs text-gray-400">Powered by Gemini 2.0</p>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: 200, maxHeight: 400 }}>
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-cyan-600 to-blue-600 text-white rounded-tr-sm'
                      : 'bg-white/10 text-gray-200 rounded-tl-sm border border-white/10'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p className="text-xs opacity-50 mt-1">{format(msg.timestamp, 'HH:mm')}</p>
                </div>
              </div>
            ))}

            {aiLoading && (
              <div className="flex justify-start">
                <div className="bg-white/10 border border-white/10 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1.5 items-center">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      className="w-2 h-2 rounded-full bg-cyan-400"
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Sensor context strip */}
          {latest && (
            <div className="px-4 py-2 border-t border-white/10 flex gap-3 overflow-x-auto text-xs text-gray-500">
              <span>🌱 {latest.soil_moisture ?? '--'}%</span>
              <span>💧 {latest.water_level ?? '--'}%</span>
              <span>🌡️ {latest.temperature?.toFixed(1) ?? '--'}°C</span>
              <span>💨 {latest.humidity?.toFixed(0) ?? '--'}%</span>
            </div>
          )}

          {/* Input */}
          <div className="px-3 py-3 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your plants..."
              disabled={aiLoading}
              className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-cyan-500/60 focus:bg-white/15 transition-all disabled:opacity-50"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleSend}
              disabled={aiLoading || !input.trim()}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-green-500 to-cyan-500 text-black font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-cyan-500/30 transition-shadow"
            >
              →
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
