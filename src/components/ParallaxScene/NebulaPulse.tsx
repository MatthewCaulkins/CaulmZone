'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { SkyDirector } from './SkyDirector'
import { generateNebulaTexture, type NebulaNoise } from './NebulaTexture'

type Nebula = {
  id: string
  x: number
  y: number
  width: number
  height: number
  color: string
  colors: string[]
  seed: number
  noise: NebulaNoise
}

type Pulse = {
  id: number
  nebula: Nebula
  intensity: number
  duration: number
}

function seededRandom(seed: number) {
  const value = Math.sin(seed * 127.1 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

const NEBULA_NOISE = {
  crimson: {
    scale: 2.8,
    warp: 2.1,
    density: 0.53,
    contrast: 1.5,
    stretchX: 1.25,
    stretchY: 0.85,
  },
  azure: {
    scale: 2.2,
    warp: 1.2,
    density: 0.49,
    contrast: 1.2,
    stretchX: 1.4,
    stretchY: 0.7,
  },
  emerald: {
    scale: 3.6,
    warp: 2.4,
    density: 0.57,
    contrast: 1.8,
    stretchX: 0.9,
    stretchY: 1.1,
  },
  amber: {
    scale: 2.4,
    warp: 1.5,
    density: 0.47,
    contrast: 1.1,
    stretchX: 1.0,
    stretchY: 0.9,
  },
  violet: {
    scale: 3.0,
    warp: 2.2,
    density: 0.55,
    contrast: 1.6,
    stretchX: 1.5,
    stretchY: 0.65,
  },
} as const

const DEFINITIONS = [
  {
    id: 'crimson',
    x: 12,
    y: 26,
    width: 650,
    height: 820,
    color: '#e34253',
    colors: ['#ff785e', '#d83d50', '#f01414', '#a72748'],
    seed: 11,
    noise: NEBULA_NOISE.crimson,
  },
  {
    id: 'azure',
    x: 23,
    y: 63,
    width: 690,
    height: 750,
    color: '#1967e6',
    colors: ['#86baff', '#568fe8', '#098ff5', '#5473bc'],
    seed: 27,
    noise: NEBULA_NOISE.azure,
  },
  {
    id: 'emerald',
    x: 72,
    y: 32,
    width: 840,
    height: 680,
    color: '#0cc051',
    colors: ['#7ee8c8', '#3eae9f', '#408a65', '#23b17a'],
    seed: 43,
    noise: NEBULA_NOISE.emerald,
  },
  {
    id: 'amber',
    x: 62,
    y: 58,
    width: 980,
    height: 780,
    color: '#ec8d1f',
    colors: ['#ffce83', '#e89a52', '#e28c12', '#c87857'],
    seed: 61,
    noise: NEBULA_NOISE.amber,
  },
  {
    id: 'violet',
    x: 72,
    y: 9,
    width: 640,
    height: 430,
    color: '#e513f8',
    colors: ['#ffa7fb', '#ed65e2', '#eb0bc6', '#9e1e98'],
    seed: 83,
    noise: NEBULA_NOISE.violet,
  },
]

const NEBULAE: Nebula[] = DEFINITIONS

export function NebulaPulse({ director }: { director: SkyDirector }) {
  const lastNebulaId = useRef<string | null>(null)
  const [pulse, setPulse] = useState<Pulse | null>(null)
  const [textures, setTextures] = useState<Record<string, string>>({})

  // generate clouds
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let index = 0

    const generateNext = () => {
      if (cancelled || index >= NEBULAE.length) return

      const nebula = NEBULAE[index++]
      const texture = generateNebulaTexture(nebula)

      if (!cancelled && texture) {
        setTextures((current) => ({
          ...current,
          [nebula.id]: texture,
        }))
      }

      if (index < NEBULAE.length) {
        timer = setTimeout(generateNext, 100)
      }
    }

    timer = setTimeout(generateNext, 250)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  // Subscribe to the Sky Director
  useEffect(() => {
    return director.subscribe((event) => {
      if (event.type !== 'nebula-pulse') return

      const available = NEBULAE.filter(
        (nebula) => textures[nebula.id] && nebula.id !== lastNebulaId.current,
      )

      if (!available.length) return

      const nebula = available[Math.floor(Math.random() * available.length)]

      lastNebulaId.current = nebula.id

      setPulse({
        id: performance.now(),
        nebula,
        intensity: event.intensity,
        duration: event.duration,
      })
    })
  }, [director, textures])

  return (
    <div className="parallax-scene__nebula-events" aria-hidden="true">
      {pulse && (
        <div
          key={pulse.id}
          className={`parallax-scene__nebula-pulse parallax-scene__nebula-pulse--${pulse.nebula.id}`}
          style={
            {
              '--pulse-x': `${pulse.nebula.x}%`,
              '--pulse-y': `${pulse.nebula.y}%`,
              '--pulse-width': `${pulse.nebula.width}px`,
              '--pulse-height': `${pulse.nebula.height}px`,
              '--pulse-color': pulse.nebula.color,
              '--pulse-intensity': pulse.intensity,
              '--pulse-duration': `${pulse.duration}ms`,
            } as CSSProperties
          }
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) {
              setPulse((current) => (current?.id === pulse.id ? null : current))
            }
          }}
        >
          <div className="parallax-scene__nebula-haze" />

          {textures[pulse.nebula.id] && (
            <div
              className="parallax-scene__nebula-gas"
              style={{
                backgroundImage: `url("${textures[pulse.nebula.id]}")`,
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}
