'use client'

import { useEffect } from 'react'
import type { CSSProperties, RefObject } from 'react'

import './Terrain.scss'
import { calculateTerrainLayout } from '@/lib/terrainScale'

import type { GraphicsQuality } from './GraphicsQuality'
import { CloudLayer } from './CloudLayer'

type SceneLayer = {
  id: string
  src: string
  speed: number
}

const layers: SceneLayer[] = [
  { id: 'mountains-far', src: '/scene/mountains_far.png', speed: 0.025 },
  { id: 'mountains-mid', src: '/scene/mountains_mid.png', speed: 0.055 },
  { id: 'hills', src: '/scene/foreground_hills.png', speed: 0.085 },
  { id: 'trees', src: '/scene/trees.png', speed: 0.12 },
  { id: 'lake', src: '/scene/lake_gentle_loop.gif', speed: 0.045 },
]

export function Terrain({
  sceneRef,
  graphics,
}: {
  sceneRef: RefObject<HTMLDivElement | null>
  graphics: GraphicsQuality
}) {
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
  }, [sceneRef])

  return (
    <>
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

      <CloudLayer depth="far" graphics={graphics} />
      <CloudLayer depth="mid" graphics={graphics} />
      <CloudLayer depth="close" graphics={graphics} />
    </>
  )
}
