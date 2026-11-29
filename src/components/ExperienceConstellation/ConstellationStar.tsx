import { useId } from 'react'
import type { CSSProperties } from 'react'

import './ConstellationStar.scss'

type ConstellationStarProps = {
  x: number
  y: number
  size?: number
  index?: number
}

export function ConstellationStar({ x, y, size = 1, index = 0 }: ConstellationStarProps) {
  const gradientId = useId()

  return (
    <g
      className="constellation-star"
      transform={`translate(${x} ${y})`}
      style={
        {
          '--star-delay': `${-(index * 1.37) % 6}s`,
          '--star-duration': `${4 + (index % 4)}s`,
        } as CSSProperties
      }
    >
      <defs>
        <radialGradient id={gradientId}>
          <stop offset="0%" stopColor="white" />
          <stop offset="20%" stopColor="currentColor" stopOpacity="0.85" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0.25" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={`scale(${size})`}>
        <g className="constellation-star__light">
          <circle className="constellation-star__glow" r="5" fill={`url(#${gradientId})`} />

          <path
            className="constellation-star__flare"
            d="
              M 0 -4
              Q 0.4 -0.5 0.7 -0.4
              L 4 0
              L 0.7 0.4
              Q 0.4 0.5 0 4
              Q -0.4 0.5 -0.7 0.4
              L -4 0
              L -0.7 -0.4
              Q -0.4 -0.5 0 -4
              Z
            "
            fill="currentColor"
          />

          <path
            className="constellation-star__rays"
            d="
              M -1.8 -1.8 L 1.8 1.8
              M -1.8 1.8 L 1.8 -1.8
            "
            stroke="currentColor"
            strokeWidth="0.15"
          />

          <circle className="constellation-star__core" r="0.65" fill="white" />
        </g>
      </g>
    </g>
  )
}
