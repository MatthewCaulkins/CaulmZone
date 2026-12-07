'use client'

import { useEffect, useRef } from 'react'
import type { SkyDirector } from './SkyDirector'
import type { GraphicsQuality } from './GraphicsQuality'

type Point = { x: number; y: number }

type Meteor = {
  start: Point
  direction: Point
  distance: number
  born: number
  duration: number
  width: number
  color: string
  bend: number
}

type Ember = {
  x: number
  y: number
  vx: number
  vy: number
  born: number
  duration: number
  radius: number
  color: string
}

type StormEvent = {
  count: number
  intensity: number
  duration: number
}

const COLORS = ['#ffcc80', '#ffad55', '#ff8c42', '#ffd6a0', '#ffb347', '#ffe0b2']

const random = (min: number, max: number) => min + Math.random() * (max - min)

function meteorPoint(m: Meteor, t: number): Point {
  const dx = m.direction.x * m.distance
  const dy = m.direction.y * m.distance

  const endX = m.start.x + dx
  const endY = m.start.y + dy

  const controlX = (m.start.x + endX) / 2 - m.direction.y * m.bend
  const controlY = (m.start.y + endY) / 2 + m.direction.x * m.bend

  const u = 1 - t

  return {
    x: u * u * m.start.x + 2 * u * t * controlX + t * t * endX,
    y: u * u * m.start.y + 2 * u * t * controlY + t * t * endY,
  }
}

function meteorTangent(m: Meteor, t: number): Point {
  const a = meteorPoint(m, Math.max(0, t - 0.005))
  const b = meteorPoint(m, Math.min(1, t + 0.005))

  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.hypot(dx, dy) || 1

  return { x: dx / length, y: dy / length }
}

export function MeteorStorms({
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

    let width = 0
    let height = 0
    let frame = 0
    let meteors: Meteor[] = []
    let embers: Ember[] = []
    let scheduled: ReturnType<typeof setTimeout>[] = []
    let running = false
    let settings = graphics.settings

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25, settings.meteorDpr)

      width = rect.width
      height = rect.height

      const bufferWidth = Math.round(width * dpr)
      const bufferHeight = Math.round(height * dpr)
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const clearStorm = () => {
      scheduled.forEach(clearTimeout)
      scheduled = []
      meteors = []
      embers = []
      cancelAnimationFrame(frame)
      running = false
      ctx.clearRect(0, 0, width, height)
    }

    const animate = (now: number) => {
      if (document.hidden || reducedMotion.matches) {
        clearStorm()
        return
      }

      // Clear the previous frame before drawing current positions.
      ctx.clearRect(0, 0, width, height)
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0

      meteors = meteors.filter((m) => now - m.born < m.duration)
      embers = embers.filter((e) => now - e.born < e.duration)

      for (const meteor of meteors) {
        const progress = Math.min((now - meteor.born) / meteor.duration, 1)

        const fade = Math.min(1, progress / 0.15) * Math.min(1, (1 - progress) / 0.25)

        const head = meteorPoint(meteor, progress)
        const tangent = meteorTangent(meteor, progress)

        const x = head.x
        const y = head.y

        // Tails

        const trailFraction = 0.35
        const trailStart = Math.max(0, progress - trailFraction)

        const tail = meteorPoint(meteor, trailStart)

        const gradient = ctx.createLinearGradient(tail.x, tail.y, x, y)

        gradient.addColorStop(0, 'rgba(255,110,35,0)')
        gradient.addColorStop(0.3, meteor.color)
        gradient.addColorStop(0.75, '#ffca7a')
        gradient.addColorStop(1, '#fff4d9')

        // Draw individual sections so the trail tapers toward the tail.
        const segments = settings.meteorSegments

        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.shadowColor = meteor.color
        ctx.shadowBlur = 1
        ctx.strokeStyle = gradient

        for (let i = 0; i < segments; i++) {
          const t0 = trailStart + (progress - trailStart) * (i / segments)

          const t1 = trailStart + (progress - trailStart) * ((i + 1) / segments)

          const p0 = meteorPoint(meteor, t0)
          const p1 = meteorPoint(meteor, t1)

          // 0 at the tail, 1 at the head.
          const taper = (i + 1) / segments

          ctx.globalAlpha = fade * Math.pow(taper, 0.65)
          ctx.lineWidth = meteor.width * 1.8 * Math.pow(taper, 1.25)

          ctx.beginPath()
          ctx.moveTo(p0.x, p0.y)
          ctx.lineTo(p1.x, p1.y)
          ctx.stroke()
        }

        ctx.globalAlpha = 1
        ctx.shadowBlur = 0

        // Burning meteor head
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(Math.atan2(tangent.y, tangent.x))

        const r = meteor.width

        // Soft plasma envelope surrounding the fireball.
        const plasma = ctx.createRadialGradient(r * 0.2, 0, r * 0.3, -r * 0.6, 0, r * 4.2)

        plasma.addColorStop(0, 'rgba(255,245,205,0.85)')
        plasma.addColorStop(0.2, 'rgba(255,175,75,0.65)')
        plasma.addColorStop(0.5, 'rgba(255,95,25,0.35)')
        plasma.addColorStop(1, 'rgba(255,65,15,0)')

        ctx.globalAlpha = fade
        ctx.fillStyle = plasma

        ctx.beginPath()
        ctx.ellipse(-r * 0.5, 0, r * 4.2, r * 2.6, 0, 0, Math.PI * 2)
        ctx.fill()

        // Irregular hot core, elongated along the direction of travel.
        ctx.fillStyle = '#fff1ce'
        ctx.shadowColor = '#ff9b42'
        ctx.shadowBlur = 7

        ctx.beginPath()
        ctx.ellipse(0, 0, r * 1.15, r * 0.55, 0, 0, Math.PI * 2)
        ctx.fill()

        ctx.restore()

        // Small fragments shed behind the head.

        const emissionCount =
          Math.random() < settings.meteorDebris ? (Math.random() < 0.4 ? 2 : 1) : 0

        for (let i = 0; i < emissionCount && embers.length < 250; i++) {
          const backward = random(2, 22)
          const sideways = random(-meteor.width * 2.5, meteor.width * 2.5)

          const normalX = -tangent.y
          const normalY = tangent.x

          const largeFragment = Math.random() < 0.12

          embers.push({
            x: x - tangent.x * backward + normalX * sideways,
            y: y - tangent.y * backward + normalY * sideways,

            vx: -tangent.x * random(0.03, 0.12) + normalX * random(-0.06, 0.06),

            vy: -tangent.y * random(0.03, 0.12) + normalY * random(-0.06, 0.06),

            born: now,
            duration: largeFragment ? random(550, 1100) : random(250, 700),

            radius: largeFragment ? random(1.4, 2.5) : random(0.4, 1.3),

            color: Math.random() < 0.6 ? '#ff8a36' : '#ffd08a',
          })
        }
      }

      ctx.shadowBlur = 0

      for (const ember of embers) {
        const age = now - ember.born
        const progress = age / ember.duration

        ctx.globalAlpha = (1 - progress) * 0.8
        ctx.fillStyle = ember.color

        ctx.beginPath()
        ctx.arc(
          ember.x + ember.vx * age,
          ember.y + ember.vy * age,
          ember.radius * (1 - progress),
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }

      ctx.globalAlpha = 1

      if (meteors.length || embers.length || scheduled.length) {
        frame = requestAnimationFrame(animate)
      } else {
        running = false
      }
    }

    const startAnimation = () => {
      if (running) return
      running = true
      frame = requestAnimationFrame(animate)
    }

    const startStorm = (event: StormEvent) => {
      if (reducedMotion.matches || document.hidden || !width || !height) return

      clearStorm()

      //   const intensity = Math.max(0, Math.min(1, event.intensity))
      const count = Math.max(1, Math.floor(event.count * settings.meteorCount))

      // Shared origin and trajectory.
      //   const origin = {
      //     x: random(width * 0.25, width * 0.65),
      //     y: random(height * 0.2, height * 0.5),
      //   }

      const stormBend = random(-25, 25)
      const fallingRight = Math.random() < 0.5
      const angle = fallingRight ? random(0.8, 1.2) : random(1.95, 2.35)

      const direction = {
        x: Math.cos(angle),
        y: Math.sin(angle),
      }

      const perpendicular = {
        x: -direction.y,
        y: direction.x,
      }

      // Place the formation anywhere in the visible sky.
      const viewport = canvas.closest('.parallax-scene')?.querySelector('.parallax-scene__viewport')
      const viewportHeight = viewport?.clientHeight ?? window.innerHeight
      const visibleSkyBottom = Math.min(viewportHeight * 0.52, height * 0.4)

      const formationWidth = Math.min(width * 0.5, visibleSkyBottom * 0.55, 500)

      const center = {
        x: random(width * 0.25, width * 0.75),
        y: random(visibleSkyBottom * 0.12, visibleSkyBottom * 0.35),
      }

      const baseDistance = width * 0.42
      const spawnWindow = 4000

      for (let i = 0; i < count; i++) {
        const delay = random(0, spawnWindow)

        const timer = setTimeout(() => {
          scheduled = scheduled.filter((t) => t !== timer)

          if (document.hidden || reducedMotion.matches) return

          const spread = (i / Math.max(1, count - 1) - 0.5) * formationWidth

          const jitter = random(-18, 18)
          const offset = spread + jitter

          meteors.push({
            start: {
              x: center.x + perpendicular.x * offset,
              y: center.y + perpendicular.y * offset,
            },
            direction,
            distance: baseDistance * random(0.85, 1.15),
            born: performance.now(),
            duration: random(1800, 2500),
            width: random(2.5, 4.5),
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            bend: stormBend,
          })

          startAnimation()
        }, delay)

        scheduled.push(timer)
      }

      startAnimation()
    }

    const unsubscribe = director.subscribe((event) => {
      if (event.type === 'meteor-storm') {
        startStorm(event)
      }
    })

    const unsubscribeGraphics = graphics.subscribe((next) => {
      if (settings === next) return

      settings = next
      resize()
    })

    const handleVisibility = () => {
      if (document.hidden) clearStorm()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      clearStorm()
      unsubscribe()
      unsubscribeGraphics()
      observer.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [director, graphics])

  return <canvas ref={canvasRef} className="parallax-scene__meteor-storms" aria-hidden="true" />
}
