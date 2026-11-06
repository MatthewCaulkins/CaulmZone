'use client'

import { useEffect, useMemo, useRef } from 'react'
import type { CSSProperties } from 'react'

import './ParallaxScene.scss'
import { ShootingStars } from './ShootingStars'

import { calculateTerrainLayout } from '@/lib/terrainScale'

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

type SceneLayer = {
  id: string
  src: string
  speed: number
}

const layers: SceneLayer[] = [
  { id: 'mountains-far', src: '/scene/mountains_far.png', speed: 0.025 },
  { id: 'mountains-mid', src: '/scene/mountains_mid.png', speed: 0.055 },
  { id: 'hills', src: '/scene/foreground_hills.png', speed: 0.085 },
  // { id: 'trees-left', src: '/scene/trees_left.png', speed: 0.12 },
  // { id: 'trees-right', src: '/scene/trees_right.png', speed: 0.12 },
  { id: 'trees', src: '/scene/trees.png', speed: 0.12 },
  { id: 'lake', src: '/scene/lake_ripple_loop.gif', speed: 0.045 },
]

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

export function ParallaxScene() {
  const sceneRef = useRef<HTMLDivElement>(null)
  const stars = useMemo(() => createStars(STAR_COUNT), [])

  // Terrain effect

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const updateTerrainLayout = () => {
      const { scale, bottomFactor } = calculateTerrainLayout(window.innerWidth, window.innerHeight)

      scene.style.setProperty('--terrain-scale', scale.toFixed(4))

      scene.style.setProperty('--terrain-bottom-factor', bottomFactor.toFixed(4))
    }

    updateTerrainLayout()

    window.addEventListener('resize', updateTerrainLayout)

    return () => {
      window.removeEventListener('resize', updateTerrainLayout)
    }
  }, [])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let target = 0
    let current = 0
    let frame = 0

    // Smaller = smoother, but more delayed.
    const damping = 0.075

    const readScroll = () => {
      const rect = scene.getBoundingClientRect()
      target = Math.max(0, -rect.top)
    }

    const animate = () => {
      if (motionQuery.matches) {
        current = 0
        scene.parentElement?.style.setProperty('--scene-scroll', '0px')
      } else {
        current += (target - current) * damping

        if (Math.abs(target - current) < 0.1) {
          current = target
        }

        scene.parentElement?.style.setProperty('--scene-scroll', `${current.toFixed(2)}px`)
      }

      frame = window.requestAnimationFrame(animate)
    }

    readScroll()
    current = target
    animate()

    window.addEventListener('scroll', readScroll, { passive: true })
    window.addEventListener('resize', readScroll)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', readScroll)
      window.removeEventListener('resize', readScroll)
    }
  }, [])

  return (
    <div ref={sceneRef} className="parallax-scene" aria-hidden="true">
      <div className="parallax-scene__sky" />
      <div className="parallax-scene__nebula" />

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

      <ShootingStars />

      <div className="parallax-scene__moon-position">
        <div className="parallax-scene__moon-halo" />
        <img className="parallax-scene__moon" src="/scene/moon.png" alt="" draggable={false} />
      </div>

      {layers.map((layer) => (
        <img
          key={layer.id}
          className={`parallax-scene__layer parallax-scene__${layer.id}`}
          src={layer.src}
          alt=""
          draggable={false}
          style={
            {
              '--layer-speed': layer.speed,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
