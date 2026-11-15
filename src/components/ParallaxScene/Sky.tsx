'use client'

import { useMemo, useEffect, CSSProperties } from 'react'

import './Sky.scss'

import { GraphicsQuality } from './GraphicsQuality'
import { SkyDirector } from './SkyDirector'
import { AmbientStars } from './AmbientStars'
import { ShootingStars } from './ShootingStars'
import { NebulaPulse } from './NebulaPulse'
// import { SpiralStars } from './SpiralStars'
import { MeteorStorms } from './MeteorStorm'
import { Comets } from './Comets'
import { Aurora } from './Aurora'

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
  const graphics = useMemo(() => new GraphicsQuality(), [])

  useEffect(() => {
    director.start()

    return () => {
      director.stop()
    }
  }, [director])

  useEffect(() => {
    graphics.start()

    return () => graphics.stop()
  }, [graphics])

  const ambientStars = useMemo(() => stars.filter((star) => !star.flare), [stars])

  const flareStars = useMemo(() => stars.filter((star) => star.flare), [stars])

  return (
    <>
      <div className="parallax-scene__sky" />
      <div className="parallax-scene__nebula" />
      <NebulaPulse director={director} />

      <div className="parallax-scene__stars">
        <AmbientStars stars={ambientStars} brightness={1} />

        {flareStars.map((star) => (
          <span
            key={star.id}
            className="parallax-scene__star parallax-scene__star--flare"
            style={
              {
                '--x': `${star.x}%`,
                '--y': `${star.y}%`,
                '--size': `${star.size}px`,
                '--opacity': star.opacity,
                '--duration': `${star.duration}s`,
                '--delay': `${star.delay}s`,
                '--rotation': `${star.rotation}deg`,
                color:
                  (star.id + 1) % 29 === 0
                    ? '#ffc4e9'
                    : (star.id + 1) % 23 === 0
                      ? '#b7ffd9'
                      : (star.id + 1) % 19 === 0
                        ? '#ffe6ca'
                        : (star.id + 1) % 11 === 0
                          ? '#a7dcff'
                          : (star.id + 1) % 7 === 0
                            ? '#d2baff'
                            : '#ffffff',
              } as CSSProperties
            }
          />
        ))}
      </div>

      <ShootingStars director={director} />
      {/* <MeteorStorms director={director} graphics={graphics} />
      {/* <SpiralStars director={director} /> */}
      {/* <Comets director={director} /> */}

      <div className="parallax-scene__moon-position">
        <div className="parallax-scene__moon-halo" />
        <img className="parallax-scene__moon" src="/scene/moon.png" alt="" draggable={false} />
      </div>

      {/* <Aurora graphics={graphics} /> */}
    </>
  )
}
