'use client'

import { useEffect, useRef } from 'react'
import type { SkyDirector } from './SkyDirector'
import type { GraphicsQuality } from './GraphicsQuality'

type Point = { x: number; y: number }

type Spark = {
  x: number
  y: number
  vx: number
  vy: number
  born: number
  duration: number
  size: number
  color: string
}

type Comet = {
  born: number
  duration: number
  intensity: number
  start: Point
  control: Point
  end: Point
  color: string
  size: number
  lastSpark: number
  sparks: Spark[]
}

const COLORS = ['#b5d8ff', '#d6b5ff', '#80e5ff', '#ffffff', '#ffc5e9']

const random = (min: number, max: number) => min + Math.random() * (max - min)
const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

function pointOnCurve(comet: Comet, t: number): Point {
  const u = 1 - t

  return {
    x: u * u * comet.start.x + 2 * u * t * comet.control.x + t * t * comet.end.x,
    y: u * u * comet.start.y + 2 * u * t * comet.control.y + t * t * comet.end.y,
  }
}

export function Comets({
  director,
  graphics,
}: {
  director: SkyDirector
  graphics: GraphicsQuality
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const comets: Comet[] = []

    let settings = graphics.settings

    let width = 0
    let height = 0
    let frame = 0
    let lastTime = 0
    let running = false

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, settings.cometDpr)

      width = rect.width
      height = rect.height

      const bufferWidth = Math.max(1, Math.round(width * dpr))
      const bufferHeight = Math.max(1, Math.round(height * dpr))
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      if (document.hidden || reducedMotion.matches) {
        comets.length = 0
        ctx.clearRect(0, 0, width, height)
        running = false
        lastTime = 0
        return
      }

      const delta = Math.min((now - (lastTime || now)) / 1000, 0.05)
      lastTime = now

      ctx.clearRect(0, 0, width, height)

      for (let i = comets.length - 1; i >= 0; i--) {
        const comet = comets[i]
        const progress = clamp01((now - comet.born) / comet.duration)

        const fadeIn = clamp01(progress / 0.1)
        const fadeOut = clamp01((1 - progress) / 0.12)
        const visibility = Math.min(fadeIn, fadeOut) * comet.intensity

        // Tail follows the same curved trajectory as the head.
        const tailDuration = 0.18

        const segments = Math.max(6, Math.round(36 * settings.cometTrailMultiplier))

        for (let segment = 0; segment < segments; segment++) {
          const a = progress - tailDuration + (segment / segments) * tailDuration
          const b = progress - tailDuration + ((segment + 1) / segments) * tailDuration

          if (b <= 0 || a >= 1) continue

          const p1 = pointOnCurve(comet, clamp01(a))
          const p2 = pointOnCurve(comet, clamp01(b))
          const strength = (segment + 1) / segments
          const taper = strength ** 1.7

          ctx.beginPath()
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.lineCap = 'round'
          ctx.strokeStyle = comet.color
          ctx.globalAlpha = visibility * taper * 0.4
          ctx.lineWidth = comet.size * 5 * taper
          ctx.shadowBlur = 24
          ctx.shadowColor = comet.color
          ctx.stroke()

          ctx.beginPath()
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.globalAlpha = visibility * taper
          ctx.lineWidth = Math.max(0.1, comet.size * 1.25 * taper)
          ctx.shadowBlur = 12
          ctx.strokeStyle = '#f3f7ff'
          ctx.stroke()
        }

        const head = pointOnCurve(comet, progress)

        // Emit fewer sparks on lower graphics presets.
        if (progress < 0.98 && now - comet.lastSpark > 45) {
          comet.lastSpark = now

          const sparkCount = Math.max(1, Math.round(4 * settings.cometParticleMultiplier))

          for (let j = 0; j < sparkCount; j++) {
            const t = clamp01(progress - random(0, tailDuration * 0.85))
            const origin = j === 0 ? head : pointOnCurve(comet, t)

            comet.sparks.push({
              x: origin.x,
              y: origin.y,
              vx: random(-24, 24),
              vy: random(-18, 30),
              born: now,
              duration: random(350, 1000),
              size: random(0.5, 2),
              color: Math.random() < 0.25 ? '#ffffff' : comet.color,
            })
          }
        }

        // Draw and advance detached sparks.
        for (let j = comet.sparks.length - 1; j >= 0; j--) {
          const spark = comet.sparks[j]
          const age = (now - spark.born) / spark.duration

          if (age >= 1) {
            comet.sparks.splice(j, 1)
            continue
          }

          spark.x += spark.vx * delta
          spark.y += spark.vy * delta

          ctx.beginPath()
          ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2)
          ctx.fillStyle = spark.color
          ctx.globalAlpha = (1 - age) * visibility
          ctx.shadowColor = spark.color
          ctx.shadowBlur = 9
          ctx.fill()
        }

        if (progress < 1) {
          ctx.beginPath()
          ctx.arc(head.x, head.y, comet.size, 0, Math.PI * 2)
          ctx.fillStyle = '#ffffff'
          ctx.globalAlpha = visibility
          ctx.shadowColor = comet.color
          ctx.shadowBlur = 25
          ctx.fill()
        }

        if (progress >= 1 && comet.sparks.length === 0) {
          comets.splice(i, 1)
        }
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0

      // Stop rendering entirely when there are no active comets.
      if (comets.length > 0) {
        frame = requestAnimationFrame(draw)
      } else {
        running = false
        lastTime = 0
      }
    }

    const startAnimation = () => {
      if (running) return

      running = true
      lastTime = 0
      frame = requestAnimationFrame(draw)
    }

    const unsubscribeDirector = director.subscribe((event) => {
      if (event.type !== 'comet') return
      if (reducedMotion.matches || document.hidden || !width || !height) return

      const leftToRight = Math.random() < 0.5
      const startY = random(0.12, 0.45) * height
      const endY = Math.min(height * 0.85, startY + random(50, 160))

      const start = {
        x: leftToRight ? -width * 0.15 : width * 1.15,
        y: startY,
      }

      const end = {
        x: leftToRight ? width * 1.15 : -width * 0.15,
        y: endY,
      }

      comets.push({
        born: performance.now(),
        duration: event.duration * 1.5,
        intensity: event.intensity,
        start,
        control: {
          x: width * random(0.35, 0.65),
          y: Math.max(10, Math.min(startY, endY) - random(60, 180)),
        },
        end,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: random(3, 5),
        lastSpark: 0,
        sparks: [],
      })

      startAnimation()
    })

    const unsubscribeGraphics = graphics.subscribe((next) => {
      if (settings === next) return

      settings = next
      resize()
    })

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame)
        comets.length = 0
        running = false
        lastTime = 0
        ctx.clearRect(0, 0, width, height)
      }
    }

    resize()

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      unsubscribeDirector()
      unsubscribeGraphics()
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [director, graphics])

  return <canvas ref={canvasRef} className="parallax-scene__comets" aria-hidden="true" />
}
