'use client'

import { useEffect, useRef } from 'react'
import './Aurora.scss'
import type { GraphicsQuality } from './GraphicsQuality'

type Ribbon = {
  y: number
  amplitude: number
  frequency: number
  speed: number
  phase: number
  color: string
  width: number
}

const RIBBONS: Ribbon[] = [
  {
    y: 0.76,
    amplitude: 18,
    frequency: 1.2,
    speed: 0.00018,
    phase: 2.1,
    color: '#80ffd6',
    width: 1.5,
  },
  {
    y: 0.86,
    amplitude: 14,
    frequency: 2,
    speed: 0.00014,
    phase: 4.7,
    color: '#62f59f',
    width: 1.2,
  },
]

const FILAMENT_SPACING = 6
const FILAMENT_WIDTH = 32
// const FILAMENT_BLUR = 12

function getRibbonY(ribbon: Ribbon, x: number, width: number, height: number, time: number) {
  const normalizedX = x / width

  return (
    ribbon.y * height +
    Math.sin(normalizedX * Math.PI * 2 * ribbon.frequency + time + ribbon.phase) *
      ribbon.amplitude +
    Math.sin(normalizedX * Math.PI * 5 + time * 0.6) * ribbon.amplitude * 0.3
  )
}

function seededRandom(seed: number) {
  const value = Math.sin(seed) * 43758.5453
  return value - Math.floor(value)
}

function createFilamentTexture(color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 256

  const ctx = canvas.getContext('2d')!

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)

  gradient.addColorStop(0, 'rgba(0,0,0,0)')
  gradient.addColorStop(0.18, color)
  gradient.addColorStop(0.55, color)
  gradient.addColorStop(1, color)

  // Soft horizontal falloff removes the hard vertical edges.
  const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
  horizontal.addColorStop(0, 'rgba(0,0,0,0)')
  horizontal.addColorStop(0.25, 'rgba(255,255,255,0.65)')
  horizontal.addColorStop(0.5, 'rgba(255,255,255,1)')
  horizontal.addColorStop(0.75, 'rgba(255,255,255,0.65)')
  horizontal.addColorStop(1, 'rgba(0,0,0,0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.globalCompositeOperation = 'source-over'

  return canvas
}

export function Aurora({
  enabled = true,
  graphics,
}: {
  enabled?: boolean
  graphics: GraphicsQuality
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })

    if (!canvas || !ctx || !enabled) return

    const filamentTextures = RIBBONS.map((ribbon) => createFilamentTexture(ribbon.color))

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = 0
    let height = 0
    let frame = 0
    let lastDraw = 0
    let settings = graphics.settings

    const resize = () => {
      const rect = canvas.getBoundingClientRect()

      width = rect.width
      height = rect.height

      const scale = Math.min(settings.auroraResolution, settings.auroraDpr)

      const bufferWidth = Math.max(1, Math.round(width * scale))
      const bufferHeight = Math.max(1, Math.round(height * scale))
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight

      ctx.setTransform(scale, 0, 0, scale, 0, 0)

      lastDraw = 0
      render(performance.now())
    }

    const render = (now: number) => {
      if (!width || !height) return

      ctx.clearRect(0, 0, width, height)

      for (const [ribbonIndex, ribbon] of RIBBONS.entries()) {
        const texture = filamentTextures[ribbonIndex]
        const time = reducedMotion.matches ? 0 : now * ribbon.speed

        const path = new Path2D()

        for (let x = 0; x <= width + 8; x += 8) {
          const y = getRibbonY(ribbon, x, width, height, time)

          if (x === 0) path.moveTo(x, y)
          else path.lineTo(x, y)
        }

        // One shared gradient per ribbon per frame, rather
        // than creating one for every filament.
        const centerY = ribbon.y * height

        const gradient = ctx.createLinearGradient(0, centerY - 120, 0, centerY + 30)

        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
        gradient.addColorStop(0.35, ribbon.color)
        gradient.addColorStop(0.75, ribbon.color)
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx.strokeStyle = gradient
        ctx.lineWidth = FILAMENT_WIDTH
        ctx.shadowColor = ribbon.color
        ctx.shadowBlur = 0 // 5

        const filamentCount = Math.ceil(width / FILAMENT_SPACING)

        for (let i = 0; i < filamentCount; i++) {
          const x = i * FILAMENT_SPACING
          const normalizedX = x / width

          const seed = seededRandom(i * 12.9898 + ribbon.phase * 78.233)

          // Individual strands breathe at different rates.
          const slowWave = Math.sin(time * 1.8 + seed * Math.PI * 2)
          const mediumWave = Math.sin(time * 3.2 + i * 0.19)
          const fastWave = Math.sin(time * 5.5 + i * 0.43)

          // A larger traveling wave ties neighboring strands together.
          const curtainWave = Math.sin(normalizedX * Math.PI * 4 - time * 2.2 + ribbon.phase)

          const length =
            75 + seed * 45 + slowWave * 32 + mediumWave * 18 + fastWave * 8 + curtainWave * 30

          const finalLength = Math.max(25, length)

          const baseY = getRibbonY(ribbon, x, width, height, time)

          const sway = Math.sin(time * 1.4 + normalizedX * 8 + ribbon.phase) * 12

          const opacity = (0.12 + seed * 0.2) * (0.8 + Math.sin(time * 1.6 + i * 0.25) * 0.2)

          const filamentWidth = 24 + seed * 16

          ctx.globalAlpha = opacity

          ctx.drawImage(
            texture,
            x + sway - filamentWidth / 2,
            baseY - finalLength,
            filamentWidth,
            finalLength,
          )
        }

        // Keep the soft ribbon glow, but only three
        // strokes per ribbon rather than per filament.
        ctx.strokeStyle = ribbon.color
        ctx.shadowColor = ribbon.color

        ctx.lineWidth = ribbon.width * 7
        ctx.globalAlpha = 0.2
        ctx.shadowBlur = 12
        ctx.stroke(path)

        ctx.lineWidth = ribbon.width * 3
        ctx.globalAlpha = 0.4
        ctx.shadowBlur = 6
        ctx.stroke(path)

        ctx.lineWidth = ribbon.width
        ctx.globalAlpha = 0.85
        ctx.shadowBlur = 2
        ctx.stroke(path)
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    const animate = (now: number) => {
      frame = requestAnimationFrame(animate)

      if (document.hidden || reducedMotion.matches) return

      const interval = 1000 / settings.auroraFps

      if (now - lastDraw < interval) return

      lastDraw = now
      render(now)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const handleVisibility = () => {
      lastDraw = 0
    }

    document.addEventListener('visibilitychange', handleVisibility)
    reducedMotion.addEventListener('change', resize)

    const unsubscribe = graphics.subscribe((next) => {
      if (settings === next) return

      settings = next
      resize()
    })

    resize()

    if (!reducedMotion.matches) {
      frame = requestAnimationFrame(animate)
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      unsubscribe()
      document.removeEventListener('visibilitychange', handleVisibility)
      reducedMotion.removeEventListener('change', resize)
    }
  }, [enabled, graphics])

  return <canvas ref={canvasRef} className="parallax-scene__aurora" aria-hidden="true" />
}
