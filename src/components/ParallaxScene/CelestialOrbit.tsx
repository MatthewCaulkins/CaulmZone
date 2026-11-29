'use client'

import type { CSSProperties } from 'react'

import { useEffect, useRef, useState } from 'react'
import './CelestialOrbit.scss'

type CelestialOrbitProps = {
  direction?: 'clockwise' | 'counterclockwise'
}

const TRAIL_SEGMENTS = 20
const TRAIL_LENGTH = 26

const TRAIL = Array.from({ length: TRAIL_SEGMENTS }, (_, index) => {
  const strength = (index + 1) / TRAIL_SEGMENTS
  const length = TRAIL_LENGTH * (1 - index / TRAIL_SEGMENTS)

  return {
    length,
    opacity: 0.015 + strength ** 2 * 0.12,
    width: 1 + strength ** 2 * 1.5,
  }
})

export function CelestialOrbit({ direction = 'clockwise' }: CelestialOrbitProps) {
  const ref = useRef<SVGSVGElement>(null)

  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
  })

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const resize = () => {
      const width = element.clientWidth
      const height = element.clientHeight

      setDimensions((previous) => {
        if (previous.width === width && previous.height === height) {
          return previous
        }

        return { width, height }
      })
    }

    const observer = new ResizeObserver(resize)

    observer.observe(element)
    resize()

    return () => observer.disconnect()
  }, [])

  const { width, height } = dimensions
  const ready = width > 2 && height > 2

  const radius = Math.max(0, (height - 2) / 2)

  const stroke = {
    x: 1,
    y: 1,
    width: Math.max(0, width - 2),
    height: Math.max(0, height - 2),
    rx: radius,
    pathLength: 100,
    fill: 'none',
    strokeLinecap: 'round' as const,
  }

  return (
    <svg
      ref={ref}
      className={`celestial-orbit celestial-orbit--${direction}`}
      viewBox={`0 0 ${width || 1} ${height || 1}`}
      aria-hidden="true"
      focusable="false"
    >
      {ready && (
        <g
          className="celestial-orbit__track"
          transform={
            direction === 'counterclockwise' ? `translate(${width} 0) scale(-1 1)` : undefined
          }
        >
          {TRAIL.map((segment, index) => (
            <rect
              key={index}
              {...stroke}
              className="celestial-orbit__segment"
              strokeDasharray={`${segment.length} ${100 - segment.length}`}
              style={
                {
                  '--orbit-start': segment.length,
                  '--orbit-end': segment.length - 100,
                  '--segment-opacity': segment.opacity,
                  '--segment-width': segment.width,
                } as CSSProperties
              }
            />
          ))}

          <rect {...stroke} className="celestial-orbit__head" strokeDasharray="0.4 99.6" />
        </g>
      )}
    </svg>
  )
}
