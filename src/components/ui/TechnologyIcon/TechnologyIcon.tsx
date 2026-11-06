import type { CSSProperties } from 'react'
import type { Media, Technology } from '@/payload-types'

import './TechnologyIcon.scss'

type TechnologyIconProps = {
  technology: Technology
  showLabel?: boolean
}

export function TechnologyIcon({ technology, showLabel = false }: TechnologyIconProps) {
  const icon =
    technology.icon && typeof technology.icon === 'object' ? (technology.icon as Media) : null

  const maskStyle: CSSProperties | undefined = icon?.url
    ? {
        maskImage: `url("${icon.url}")`,
        WebkitMaskImage: `url("${icon.url}")`,
      }
    : undefined

  return (
    <span className="technology-icon" title={technology.name} aria-label={technology.name}>
      {icon?.url ? (
        <span className="technology-icon__symbol" style={maskStyle} aria-hidden="true" />
      ) : (
        <span className="technology-icon__fallback" aria-hidden="true">
          {technology.name.slice(0, 2)}
        </span>
      )}

      {showLabel && <span className="technology-icon__label">{technology.name}</span>}
    </span>
  )
}
