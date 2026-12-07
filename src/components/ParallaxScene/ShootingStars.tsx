'use client'

import type { SkyDirector } from './SkyDirector'

import { useEffect, useRef } from 'react'

type Point = { x: number; y: number }

type Meteor = {
  start: Point
  end: Point
  bend: number
  born: number
  duration: number
  length: number
  color: string
  width: number
}

const COLORS = ['#ffffff', '#b5d8ff', '#80e5ff', '#b8ffdf', '#ffe4a3', '#d6b5ff', '#ffc5e9']

const random = (min: number, max: number) => min + Math.random() * (max - min)

function pointOnCurve(m: Meteor, t: number): Point {
  const midX = (m.start.x + m.end.x) / 2
  const midY = (m.start.y + m.end.y) / 2

  const dx = m.end.x - m.start.x
  const dy = m.end.y - m.start.y
  const distance = Math.hypot(dx, dy) || 1

  const controlX = midX - (dy / distance) * m.bend
  const controlY = midY + (dx / distance) * m.bend

  const u = 1 - t

  return {
    x: u * u * m.start.x + 2 * u * t * controlX + t * t * m.end.x,
    y: u * u * m.start.y + 2 * u * t * controlY + t * t * m.end.y,
  }
}

export function ShootingStars({ director }: { director: SkyDirector }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = 0
    let height = 0
    let frame = 0
    let pendingSpawns = 0
    let meteors: Meteor[] = []

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = rect.width
      height = rect.height

      const bufferWidth = Math.round(width * dpr)
      const bufferHeight = Math.round(height * dpr)
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function spawn(now: number) {
      const angle = random(-Math.PI, Math.PI)
      const distance = random(150, 575)
      const start = {
        x: random(width * 0.05, width * 0.95),
        y: random(height * 0.05, height * 0.85),
      }

      meteors.push({
        start,
        end: {
          x: start.x + Math.cos(angle) * distance,
          y: start.y + Math.sin(angle) * distance,
        },
        bend: Math.random() < 0.35 ? random(-90, 90) : random(-18, 18),
        born: now,
        duration: random(280, 750),
        length: random(0.18, 0.42),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        width: random(1, 2.4),
      })
    }

    const draw = (now: number) => {
      frame = 0
      ctx.clearRect(0, 0, width, height)

      const count = pendingSpawns
      pendingSpawns = 0
      if (document.hidden || reducedMotion.matches || !width || !height) {
        meteors = []
        return
      }

      for (let i = 0; i < count; i++) {
        spawn(now)
      }

      meteors = meteors.filter((m) => now - m.born < m.duration)

      for (const meteor of meteors) {
        const progress = Math.min((now - meteor.born) / meteor.duration, 1)

        const fadeIn = Math.min(1, progress / 0.12)
        const fadeOut = Math.min(1, (1 - progress) / 0.18)
        const visibility = Math.max(0, Math.min(fadeIn, fadeOut))

        const segments = 24

        for (let i = 0; i < segments; i++) {
          const a = progress - meteor.length + (i / segments) * meteor.length
          const b = progress - meteor.length + ((i + 1) / segments) * meteor.length

          if (b <= 0 || a >= 1) continue

          const p1 = pointOnCurve(meteor, Math.max(0, a))
          const p2 = pointOnCurve(meteor, Math.min(1, b))

          const strength = (i + 1) / segments

          ctx.beginPath()
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.strokeStyle = meteor.color
          ctx.globalAlpha = visibility * strength * strength * 0.85
          ctx.lineWidth = meteor.width * (0.15 + strength)
          ctx.lineCap = 'round'
          ctx.shadowBlur = 8 * strength
          ctx.shadowColor = meteor.color
          ctx.stroke()
        }

        const head = pointOnCurve(meteor, progress)

        ctx.globalAlpha = visibility
        ctx.shadowBlur = 12
        ctx.shadowColor = meteor.color
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(head.x, head.y, meteor.width, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      if (meteors.length) frame = requestAnimationFrame(draw)
    }

    const unsubscribe = director.subscribe((event) => {
      if (event.type !== 'shooting-star' || document.hidden || reducedMotion.matches) return

      pendingSpawns += event.count
      if (!frame) frame = requestAnimationFrame(draw)
    })
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      unsubscribe()
    }
  }, [director])

  return <canvas ref={canvasRef} className="parallax-scene__shooting-stars" aria-hidden="true" />
}
