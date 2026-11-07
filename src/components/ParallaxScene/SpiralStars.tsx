'use client'

import { useEffect, useRef } from 'react'
import type { SkyDirector } from './SkyDirector'

type Spiral = {
  born: number
  duration: number
  intensity: number
  x: number
  y: number
  direction: number
  particles: {
    angle: number
    radius: number
    size: number
    color: string
  }[]
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))
const easeInCubic = (value: number) => value ** 3
const easeOutCubic = (value: number) => 1 - (1 - value) ** 3

const COLORS = ['#ffffff', '#d9b7ff', '#8ecbff', '#ffc9ed', '#a6ffe8']

const random = (min: number, max: number) => min + Math.random() * (max - min)

export function SpiralStars({ director }: { director: SkyDirector }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const spirals: Spiral[] = []

    let width = 0
    let height = 0
    let frame = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = rect.width
      height = rect.height

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const unsubscribe = director.subscribe((event) => {
      if (event.type !== 'spiral') return
      if (reducedMotion.matches || document.hidden) return

      spirals.push({
        born: performance.now(),
        duration: event.duration,
        intensity: event.intensity,
        x: random(0.2, 0.8),
        y: random(0.12, 0.55),
        direction: Math.random() < 0.5 ? -1 : 1,
        particles: Array.from({ length: 65 }, () => ({
          angle: random(0, Math.PI * 2),
          radius: Math.sqrt(Math.random()),
          size: random(0.7, 2.5),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        })),
      })
    })

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, width, height)

      if (document.hidden || reducedMotion.matches) {
        spirals.length = 0
        return
      }

      for (let s = spirals.length - 1; s >= 0; s--) {
        const spiral = spirals[s]
        const progress = (now - spiral.born) / spiral.duration

        if (progress >= 1) {
          spirals.splice(s, 1)
          continue
        }

        // const fadeIn = Math.min(1, progress / 0.2)
        // const fadeOut = Math.min(1, (1 - progress) / 0.25)
        // const visibility = Math.min(fadeIn, fadeOut)

        const centerX = spiral.x * width
        const centerY = spiral.y * height
        const baseRadius = Math.min(width, height) * 0.2

        // 0–68%: stars spiral tightly inward.
        // 68–76%: they compress into a bright central point.
        // 76–90%: they explode outward.
        // 90–100%: the burst disappears.

        const collapse = easeInCubic(clamp01(progress / 0.68))
        const burst = easeOutCubic(clamp01((progress - 0.76) / 0.14))

        const expansion = progress < 0.76 ? 1 - collapse * 0.965 : 0.035 + burst * 2.8

        const rotation = spiral.direction * (collapse * Math.PI * 7 + burst * Math.PI * 0.85)

        const fadeIn = clamp01(progress / 0.08)
        const fadeOut = progress < 0.82 ? 1 : 1 - easeInCubic(clamp01((progress - 0.82) / 0.12))

        const visibility = fadeIn * fadeOut

        // Contract, swirl, then disperse.
        // const expansion =
        //   progress < 0.55 ? 1 - progress * 0.65 : 0.6425 + ((progress - 0.55) / 0.45) * 1.5

        // const rotation = spiral.direction * progress * Math.PI * 4

        for (const particle of spiral.particles) {
          const radius = particle.radius * baseRadius * expansion

          const angle = particle.angle + rotation * (1.4 - particle.radius * 0.65)

          const x = centerX + Math.cos(angle) * radius
          const y = centerY + Math.sin(angle) * radius

          const burstBrightness = progress >= 0.76 && progress < 0.88 ? 1.5 : 1

          ctx.beginPath()
          ctx.arc(x, y, particle.size * burstBrightness, 0, Math.PI * 2)
          ctx.fillStyle = particle.color
          ctx.globalAlpha = visibility * spiral.intensity
          ctx.shadowColor = particle.color
          ctx.shadowBlur = progress >= 0.76 ? 18 : 10
          ctx.fill()
          //       const radius = particle.radius * baseRadius * expansion

          //       const angle = particle.angle + rotation * (1.4 - particle.radius * 0.65)

          //       const x = centerX + Math.cos(angle) * radius
          //       const y = centerY + Math.sin(angle) * radius

          //       ctx.beginPath()
          //       ctx.arc(x, y, particle.size, 0, Math.PI * 2)
          //       ctx.fillStyle = particle.color
          //       ctx.globalAlpha = visibility * spiral.intensity
          //       ctx.shadowColor = particle.color
          //       ctx.shadowBlur = 10
          //       ctx.fill()
        }

        const flash = Math.max(0, 1 - Math.abs(progress - 0.76) / 0.055)

        if (flash > 0) {
          ctx.beginPath()
          ctx.arc(centerX, centerY, 3 + flash * 14, 0, Math.PI * 2)
          ctx.fillStyle = '#ffffff'
          ctx.globalAlpha = flash * spiral.intensity
          ctx.shadowColor = '#c9b0ff'
          ctx.shadowBlur = 35 * flash
          ctx.fill()
        }

        // Soft luminous center.
        const glow = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          baseRadius * 0.35,
        )

        glow.addColorStop(0, 'rgba(205,175,255,0.3)')
        glow.addColorStop(1, 'rgba(205,175,255,0)')

        ctx.globalAlpha = visibility * spiral.intensity
        ctx.fillStyle = glow
        ctx.shadowBlur = 0
        ctx.beginPath()
        ctx.arc(centerX, centerY, baseRadius * 0.35, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)

    return () => {
      unsubscribe()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [director])

  return <canvas ref={canvasRef} className="parallax-scene__spiral-stars" aria-hidden="true" />
}
