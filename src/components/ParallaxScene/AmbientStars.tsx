'use client'

import { useEffect, useMemo, useRef } from 'react'

export type AmbientStar = {
  id: number
  x: number
  y: number
  size: number
  opacity: number
  duration: number
  delay: number

  color?: string
  fixed?: boolean
}

type Props = {
  stars: AmbientStar[]
  brightness?: number
  twinkleDensity?: number
}

function getStarColor(id: number) {
  const index = id + 1

  if (index % 29 === 0) return '#ffc4e9'
  if (index % 23 === 0) return '#b7ffd9'
  if (index % 19 === 0) return '#ffe6ca'
  if (index % 11 === 0) return '#a7dcff'
  if (index % 7 === 0) return '#d2baff'

  return '#ffffff'
}

function seededRandom(seed: number) {
  const value = Math.sin(seed) * 10000
  return value - Math.floor(value)
}

function prepareCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  const bufferWidth = Math.round(rect.width * dpr)
  const bufferHeight = Math.round(rect.height * dpr)
  if (canvas.width !== bufferWidth) canvas.width = bufferWidth
  if (canvas.height !== bufferHeight) canvas.height = bufferHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  return {
    ctx,
    width: rect.width,
    height: rect.height,
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  star: AmbientStar,
  width: number,
  height: number,
  opacity: number,
) {
  const x = (star.x / 100) * width
  const y = (star.y / 100) * height

  const radius = Math.max(0.65, star.size * 1.5)
  const color = star.color ?? getStarColor(star.id)

  ctx.globalAlpha = Math.max(0, Math.min(1, opacity * 1.7))

  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = star.size > 2 ? 8 : 3

  ctx.beginPath()

  ctx.arc(star.fixed ? x : x + radius, star.fixed ? y : y + radius, radius, 0, Math.PI * 2)

  ctx.fill()
}

export function AmbientStars({ stars, brightness = 1, twinkleDensity = 0.12 }: Props) {
  const staticRef = useRef<HTMLCanvasElement>(null)
  const twinkleRef = useRef<HTMLCanvasElement>(null)

  const { staticStars, twinkleStars } = useMemo(() => {
    const staticStars: AmbientStar[] = []
    const twinkleStars: AmbientStar[] = []

    for (const star of stars) {
      if (seededRandom((star.id + 1) * 13.37) < twinkleDensity) {
        twinkleStars.push(star)
      } else {
        staticStars.push(star)
      }
    }

    return { staticStars, twinkleStars }
  }, [stars, twinkleDensity])

  useEffect(() => {
    const canvas = staticRef.current
    if (!canvas) return

    const draw = () => {
      const prepared = prepareCanvas(canvas)
      if (!prepared) return

      const { ctx, width, height } = prepared
      ctx.clearRect(0, 0, width, height)

      for (const star of staticStars) {
        drawStar(ctx, star, width, height, star.opacity * brightness)
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()

    return () => observer.disconnect()
  }, [staticStars, brightness])

  useEffect(() => {
    const canvas = twinkleRef.current
    if (!canvas) return

    let frame = 0
    let lastDraw = 0

    const FPS = 24
    const interval = 1000 / FPS

    let prepared = prepareCanvas(canvas)

    const resize = () => {
      prepared = prepareCanvas(canvas)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const animate = (timestamp: number) => {
      frame = requestAnimationFrame(animate)

      if (document.hidden || !prepared) return
      if (timestamp - lastDraw < interval) return

      lastDraw = timestamp

      const { ctx, width, height } = prepared

      ctx.clearRect(0, 0, width, height)

      for (const star of twinkleStars) {
        const phase = ((timestamp / 1000 + star.delay) / star.duration) * Math.PI * 2

        // Slow rise and fall, with no complete disappearance.
        const twinkle = 0.65 + 0.35 * Math.sin(phase)

        drawStar(ctx, star, width, height, star.opacity * brightness * twinkle)
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [twinkleStars, brightness])

  return (
    <>
      <canvas ref={staticRef} className="parallax-scene__ambient-stars" aria-hidden="true" />
      <canvas
        ref={twinkleRef}
        className="parallax-scene__ambient-stars twinkle"
        aria-hidden="true"
      />
    </>
  )
}
