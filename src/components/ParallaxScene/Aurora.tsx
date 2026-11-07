'use client'

import { useEffect, useRef } from 'react'
import './Aurora.scss'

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
  // {
  //   y: 0.66,
  //   amplitude: 15,
  //   frequency: 1.4,
  //   speed: 0.00015,
  //   phase: 0,
  //   color: '#7e72ff',
  //   width: 2.5,
  // },
  // {
  //   y: 0.71,
  //   amplitude: 22,
  //   frequency: 1.8,
  //   speed: 0.00012,
  //   phase: 1.3,
  //   color: '#72d8ff',
  //   width: 2,
  // },
  {
    y: 0.76,
    amplitude: 18,
    frequency: 1.2,
    speed: 0.00018,
    phase: 2.1,
    color: '#80ffd6',
    width: 1.5,
  },
  // { y: 0.81, amplitude: 25, frequency: 1.6, speed: 0.0001, phase: 3.4, color: '#d18cff', width: 2 },
  {
    y: 0.86,
    amplitude: 14,
    frequency: 2.0,
    speed: 0.00014,
    phase: 4.7,
    color: 'rgb(98, 245, 159)',
    width: 1.2,
  },
]

function getRibbonY(ribbon: Ribbon, x: number, width: number, height: number, time: number) {
  const normalizedX = x / width

  const wave =
    Math.sin(normalizedX * Math.PI * 2 * ribbon.frequency + time + ribbon.phase) * ribbon.amplitude

  const secondaryWave = Math.sin(normalizedX * Math.PI * 5 + time * 0.6) * ribbon.amplitude * 0.3

  return ribbon.y * height + wave + secondaryWave
}

export function Aurora() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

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

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, width, height)

      for (const ribbon of RIBBONS) {
        const time = reducedMotion.matches ? 0 : now * ribbon.speed

        const path = new Path2D()

        for (let x = 0; x <= width + 5; x += 5) {
          const normalizedX = x / width

          const wave =
            Math.sin(normalizedX * Math.PI * 2 * ribbon.frequency + time + ribbon.phase) *
            ribbon.amplitude

          const secondaryWave =
            Math.sin(normalizedX * Math.PI * 5 + time * 0.6) * ribbon.amplitude * 0.3

          const y = getRibbonY(ribbon, x, width, height, time)

          if (x === 0) {
            path.moveTo(x, y)
          } else {
            path.lineTo(x, y)
          }
        }

        // Delicate vertical light filaments rising from the ribbon.
        const spacing = 15
        const filamentCount = Math.ceil(width / spacing)

        for (let i = 0; i < filamentCount; i++) {
          const x = i * spacing
          const normalizedX = x / width

          // Stable variation so individual strands don't flicker randomly.
          const variation = Math.sin(i * 12.9898 + ribbon.phase * 78.233) * 43758.5453
          const seed = variation - Math.floor(variation)

          const length = 28 + seed * 55 + Math.sin(normalizedX * Math.PI * 3 + time * 0.7) * 12
          // const length =
          //   15 +
          //   seed * 50 +
          //   (seed > 0.88 ? 70 : 0) +
          //   Math.sin(normalizedX * Math.PI * 3 + time * 0.7) * 12

          const baseY = getRibbonY(ribbon, x, width, height, time)

          // Slight sideways movement gives the strands a flowing quality.
          const sway = Math.sin(time * 1.4 + normalizedX * 8 + ribbon.phase) * 8

          const opacity = (0.2 + seed * 0.4) * (0.75 + Math.sin(time * 1.2 + i * 0.3) * 0.25)

          const gradient = ctx.createLinearGradient(x + sway, baseY - length, x, baseY)

          gradient.addColorStop(0, 'rgba(255,255,255,0)')
          gradient.addColorStop(0.45, ribbon.color)
          gradient.addColorStop(1, ribbon.color)

          ctx.beginPath()
          ctx.moveTo(x + sway, baseY - length)
          ctx.quadraticCurveTo(x + sway * 0.5, baseY - length * 0.5, x, baseY)

          ctx.strokeStyle = gradient
          ctx.lineWidth = 40 + seed * 1.1
          ctx.globalAlpha = opacity
          ctx.shadowColor = ribbon.color
          ctx.shadowBlur = 10
          ctx.stroke()
        }

        // Soft outer glow.
        ctx.strokeStyle = ribbon.color
        ctx.lineWidth = ribbon.width * 7
        ctx.globalAlpha = 0.2
        ctx.shadowColor = ribbon.color
        ctx.shadowBlur = 20
        ctx.stroke(path)

        // Brighter middle.
        ctx.lineWidth = ribbon.width * 3
        ctx.globalAlpha = 0.4
        ctx.shadowBlur = 10
        ctx.stroke(path)

        // Crisp luminous center.
        ctx.lineWidth = ribbon.width
        ctx.globalAlpha = 0.85
        ctx.shadowBlur = 4
        ctx.stroke(path)
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="parallax-scene__aurora" aria-hidden="true" />
}
