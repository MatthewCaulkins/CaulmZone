import type { CSSProperties } from 'react'

const SPARK_COUNT = 6

const SPARKS = Array.from({ length: SPARK_COUNT }, (_, index) => {
  const angle = (15 + ((index * 17) % 31)) * (Math.PI / 180)
  const distance = 30 + ((index * 13) % 36)
  const side = index % 2 === 0 ? -1 : 1

  return {
    x: -Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * side,
    radius: 0.9 + ((index * 7) % 9) / 10,
    delay: index * 0.085,
    duration: 0.7 + ((index * 11) % 8) / 10,
  }
})

export function StargazeArrow({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className="scene-arrow__art"
      viewBox={compact ? '38 0 62 32' : '0 0 100 32'}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Trailing light */}
      <path className="scene-arrow__trail" d="M2 16 L78 14 L96 16 L78 18 Z" fill="currentColor" />

      {/* Secondary streaks */}
      <path
        d="M24 11 L69 15 M38 22 L69 17"
        stroke="currentColor"
        strokeWidth="0.6"
        opacity="0.45"
      />

      {/* Arrowhead */}
      <path
        className="scene-arrow__head"
        d="M62 3 Q78 12 96 16 Q78 20 62 29 L74 16 Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Illuminated center */}
      <path d="M74 16 H96" stroke="white" strokeWidth="1.2" />

      {/* Star flare */}
      <path
        className="scene-arrow__flare"
        d="M74 8 L75 15 L84 16 L75 17 L74 24 L73 17 L64 16 L73 15 Z"
        fill="white"
      />
      {/* Emitted starlight */}
      <g className="scene-arrow__emissions">
        {SPARKS.map((spark, index) => (
          <circle
            key={index}
            className="scene-arrow__spark"
            cx="74"
            cy="16"
            r={spark.radius}
            fill={index % 3 === 0 ? '#ffffff' : 'currentColor'}
            style={
              {
                '--spark-x': `${spark.x}px`,
                '--spark-y': `${spark.y}px`,
                '--spark-delay': `${spark.delay}s`,
                '--spark-duration': `${spark.duration}s`,
              } as CSSProperties
            }
          />
        ))}
      </g>
      {/* Trailing particles */}
      <g className="scene-arrow__particles" fill="currentColor">
        <circle cx="18" cy="12" r="0.7" />
        <circle cx="32" cy="20" r="0.5" />
        <circle cx="46" cy="10" r="0.8" />
        <circle cx="53" cy="23" r="0.6" />
        <circle cx="60" cy="8" r="0.5" />
      </g>
    </svg>
  )
}
