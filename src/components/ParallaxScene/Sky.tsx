'use client'

import { useMemo, useEffect, CSSProperties } from 'react'

import './Sky.scss'

import { SkyDirector } from './SkyDirector'
import { ShootingStars } from './ShootingStars'
import { NebulaPulse } from './NebulaPulse'
import { SpiralStars } from './SpiralStars'
import { Comets } from './Comets'
import { Aurora } from './Aurora'
import { Clouds } from './Clouds'

const STAR_COUNT = 900
const STAR_FIELD_HEIGHT = 100

type Star = {
  id: number
  x: number
  y: number
  size: number
  opacity: number
  duration: number
  delay: number
  flare: boolean
  rotation: number
}

function seededRandom(seed: number) {
  const value = Math.sin(seed) * 10000
  return value - Math.floor(value)
}

function round(value: number, precision = 3) {
  const multiplier = 10 ** precision
  return Math.round(value * multiplier) / multiplier
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = index + 1
    const sizeRoll = seededRandom(seed * 3.7)
    const brightness = seededRandom(seed * 4.9)

    const size =
      sizeRoll > 0.992
        ? 5 + sizeRoll * 3
        : sizeRoll > 0.96
          ? 2 + sizeRoll * 2
          : 0.35 + sizeRoll * 1.1

    return {
      id: index,
      x: round(seededRandom(seed * 1.1) * 100),
      y: round(seededRandom(seed * 2.3) * STAR_FIELD_HEIGHT),
      size: round(size),
      opacity: round(0.2 + brightness * 0.8),
      duration: round(2.5 + seededRandom(seed * 5.3) * 7),
      delay: round(seededRandom(seed * 6.7) * -10),
      flare: sizeRoll > 0.985,
      rotation: round(seededRandom(seed * 9.7) * 180),
    }
  })
}

export function Sky() {
  const stars = useMemo(() => createStars(STAR_COUNT), [])
  const director = useMemo(() => new SkyDirector(), [])

  useEffect(() => {
    director.start()

    return () => {
      director.stop()
    }
  }, [director])

  return (
    <>
      <div className="parallax-scene__sky" />
      <div className="parallax-scene__nebula" />
      <NebulaPulse director={director} />

      <div className="parallax-scene__stars">
        {stars.map((star) => (
          <span
            key={star.id}
            className={['parallax-scene__star', star.flare && 'parallax-scene__star--flare']
              .filter(Boolean)
              .join(' ')}
            style={
              {
                '--x': `${star.x}%`,
                '--y': `${star.y}%`,
                '--size': `${star.size}px`,
                '--opacity': star.opacity,
                '--duration': `${star.duration}s`,
                '--delay': `${star.delay}s`,
                '--rotation': `${star.rotation}deg`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <ShootingStars director={director} />
      <SpiralStars director={director} />
      <Comets director={director} />

      <div className="parallax-scene__moon-position">
        <div className="parallax-scene__moon-halo" />
        <img className="parallax-scene__moon" src="/scene/moon.png" alt="" draggable={false} />
      </div>

      <Aurora />
      <Clouds />
    </>
  )
}
