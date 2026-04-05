'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LiveIndicator } from './LiveIndicator'
import { useStore } from '@/store/useStore'

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/analytics', label: 'Analytics' },
]

export function Navbar() {
  const pathname = usePathname()
  const { toggleChat, chatOpen } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
      style={{
        background: 'rgba(10,10,15,0.75)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-400 to-cyan-500 flex items-center justify-center text-black font-bold text-sm shadow-lg shadow-cyan-500/30">
          🌱
        </div>
        <span className="font-bold text-white text-lg group-hover:text-cyan-400 transition-colors">
          IrriAI
        </span>
      </Link>

      {/* Nav links */}
      <div className="hidden md:flex items-center gap-1">
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActive
                  ? 'text-cyan-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 rounded-lg border border-cyan-500/50 bg-cyan-500/10"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                />
              )}
            </Link>
          )
        })}
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        <LiveIndicator />

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleChat}
          className={`hidden md:block px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            chatOpen
              ? 'bg-gradient-to-r from-green-500 to-cyan-500 text-black'
              : 'border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10'
          }`}
        >
          🤖 AI Chat
        </motion.button>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col justify-center items-center w-8 h-8 gap-1.5"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span className={`block w-5 h-0.5 bg-gray-300 transition-all duration-200 ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-5 h-0.5 bg-gray-300 transition-all duration-200 ${mobileOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-gray-300 transition-all duration-200 ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>
    </motion.nav>

    {/* Mobile dropdown menu */}
    <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="fixed top-[65px] left-0 right-0 z-40 md:hidden flex flex-col gap-1 px-4 py-3"
          style={{
            background: 'rgba(10,10,15,0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/50'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
          <button
            onClick={() => { toggleChat(); setMobileOpen(false) }}
            className={`mt-1 px-4 py-3 rounded-lg text-sm font-medium text-left transition-all duration-200 ${
              chatOpen
                ? 'bg-gradient-to-r from-green-500 to-cyan-500 text-black'
                : 'border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10'
            }`}
          >
            🤖 AI Chat
          </button>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}
