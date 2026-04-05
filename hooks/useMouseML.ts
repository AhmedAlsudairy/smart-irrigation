'use client'

import { useEffect, useRef, useState } from 'react'

export function useMouseML() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [velocity, setVelocity] = useState({ x: 0, y: 0 })
  const lastPos = useRef({ x: 0, y: 0 })
  const lastTime = useRef(Date.now())

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const now = Date.now()
      const dt = Math.max(now - lastTime.current, 1)

      // Normalize to -1..1
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -((e.clientY / window.innerHeight) * 2 - 1)

      setVelocity({
        x: (nx - lastPos.current.x) / dt * 100,
        y: (ny - lastPos.current.y) / dt * 100,
      })
      setMousePos({ x: nx, y: ny })
      lastPos.current = { x: nx, y: ny }
      lastTime.current = now
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return { mousePos, velocity }
}
