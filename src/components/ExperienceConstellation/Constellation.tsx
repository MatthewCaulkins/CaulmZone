'use client'

import type { CSSProperties, MouseEventHandler } from 'react'
import type { Experience } from '@/payload-types'

import { ConstellationStar } from './ConstellationStar'

import './Constellation.scss'

type ConstellationProps = {
  experience: Experience
  selected: boolean
  onSelect: MouseEventHandler<HTMLButtonElement>
}

export function Constellation({ experience, selected, onSelect }: ConstellationProps) {
  const config = experience.stargazer

  const name = config?.constellationName || experience.organization

  const stars = config?.stars ?? []
  const connections = config?.connections ?? []

  const artwork = config?.artwork && typeof config.artwork === 'object' ? config.artwork : null

  const starMap = new Map(stars.map((star) => [star.key, star]))

  const style = {
    '--constellation-x': `${config?.x ?? 50}%`,
    '--constellation-y': `${config?.y ?? 50}%`,
    '--constellation-size': `${config?.size ?? 25}%`,

    '--constellation-mobile-x': `${config?.mobileX ?? config?.x ?? 50}%`,

    '--constellation-mobile-y': `${config?.mobileY ?? config?.y ?? 50}%`,

    '--constellation-mobile-size': `${config?.mobileSize ?? config?.size ?? 25}%`,

    '--constellation-title-x': `${config?.titleX ?? 50}%`,
    '--constellation-title-y': `${config?.titleY ?? 90}%`,
    '--constellation-mobile-title-x': `${config?.mobileTitleX ?? config?.titleX ?? 50}%`,
    '--constellation-mobile-title-y': `${config?.mobileTitleY ?? config?.titleY ?? 90}%`,
    '--constellation-color': config?.color || 'var(--theme-secondary-light)',

    '--constellation-resting-color': 'color-mix(in srgb, var(--theme-primary-light) 55%, white)',
  } as CSSProperties

  return (
    <button
      type="button"
      className={['constellation', selected && 'constellation--selected'].filter(Boolean).join(' ')}
      style={style}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Explore ${name} experience`}
    >
      <svg
        className="constellation__art"
        viewBox="0 0 100 100"
        aria-hidden="true"
        focusable="false"
      >
        {/* Underlying illustration */}
        {artwork?.url && (
          <foreignObject
            x="0"
            y="0"
            width="100"
            height="100"
            className="constellation__illustration"
          >
            <div
              className="constellation__silhouette"
              style={{
                maskImage: `url("${artwork.url}")`,
                WebkitMaskImage: `url("${artwork.url}")`,
              }}
            />
          </foreignObject>
        )}

        {/* Connecting paths */}
        <g className="constellation__connections">
          {connections.map((connection, index) => {
            const from = starMap.get(connection.from)
            const to = starMap.get(connection.to)

            if (!from || !to) return null

            return (
              <line
                key={connection.id ?? index}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </g>

        {/* Individual stars */}
        <g className="constellation__stars">
          {stars.map((star, index) => (
            <ConstellationStar
              key={star.id ?? star.key}
              x={star.x}
              y={star.y}
              size={star.size ?? 1}
              index={index}
            />
          ))}
        </g>

        {/* Fallback for unconfigured experiences */}
        {!stars.length && <ConstellationStar x={50} y={50} size={2} />}
      </svg>

      <span className="constellation__title">{name}</span>
    </button>
  )
}
