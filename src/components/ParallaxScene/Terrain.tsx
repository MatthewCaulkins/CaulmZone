'use client'

import type { CSSProperties } from 'react'

import './Terrain.scss'

import type { GraphicsQuality } from './GraphicsQuality'
import { CloudLayer } from './CloudLayer'

type SceneLayer = {
  id: string
  src: string
  speed: number
}

const layers: SceneLayer[] = [
  // Lowest terrain layer: shares the far mountains' z-index and is listed first,
  // so it renders behind every other terrain layer.
  { id: 'beach', src: '/scene/beach.png', speed: 0.12 },
  { id: 'mountains-far', src: '/scene/mountains_far.png', speed: 0.025 },
  { id: 'mountains-mid', src: '/scene/mountains_mid.png', speed: 0.055 },
  { id: 'hills', src: '/scene/foreground_hills.png', speed: 0.085 },
  { id: 'trees', src: '/scene/trees.png', speed: 0.12 },
  { id: 'lake', src: '/scene/lake_gentle_loop.gif', speed: 0.045 },
]

export function Terrain({ graphics }: { graphics: GraphicsQuality }) {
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
