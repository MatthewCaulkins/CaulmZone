'use client'

import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'

import { StargazeArrow } from './StargazeArrow'
import { CelestialOrbit } from '../ParallaxScene/CelestialOrbit'
import './SceneArrow.scss'

type ArrowEffects = {
  still?: boolean
  hover?: boolean
  active?: boolean
}

type ArrowColors = {
  base?: string
  hover?: string
  active?: string
}

type SceneArrowProps = {
  href?: string
  onClick?: () => void
  svg?: ReactNode
  text?: string
  direction?: 'left' | 'right'
  size?: 'compact' | 'normal'
  effects?: ArrowEffects
  colors?: ArrowColors
  pill?: boolean
  disabled?: boolean
  decorative?: boolean
  external?: boolean
  ariaLabel?: string
  className?: string
  orbit?: 'clockwise' | 'counterclockwise' | 'none'
}

export function SceneArrow({
  href,
  onClick,
  svg,
  text,
  direction = 'right',
  size = 'normal',
  effects = {},
  colors = {},
  pill = true,
  disabled = false,
  decorative = false,
  external = false,
  ariaLabel,
  className = '',
  orbit = direction === 'left' ? 'counterclockwise' : 'clockwise',
}: SceneArrowProps) {
  const { still = true, hover = true, active = true } = effects

  const classes = [
    'scene-arrow',
    `scene-arrow--${direction}`,
    `scene-arrow--${size}`,
    pill && 'scene-arrow--pill',
    still && 'scene-arrow--flicker',
    hover && 'scene-arrow--hover',
    active && 'scene-arrow--active',
    disabled && 'scene-arrow--disabled',
    className,
    decorative && 'scene-arrow--decorative',
    `scene-arrow--orbit-${orbit}`,
  ]
    .filter(Boolean)
    .join(' ')

  const style = {
    '--arrow-color': colors.base ?? 'var(--theme-primary-light)',
    '--arrow-hover-color': colors.hover ?? 'var(--theme-secondary-light)',
    '--arrow-active-color': colors.active ?? 'var(--theme-text)',
  } as CSSProperties

  const content = (
    <>
      {text && <span className="scene-arrow__text">{text}</span>}

      <span className="scene-arrow__icon" aria-hidden="true">
        {svg ?? <StargazeArrow compact={size === 'compact'} />}
      </span>

      {pill && !decorative && !disabled && hover && orbit !== 'none' && (
        <CelestialOrbit direction={orbit} />
      )}
    </>
  )

  if (decorative) {
    return (
      <span className={classes} style={style}>
        {content}
      </span>
    )
  }

  if (href && !disabled) {
    return (
      <Link
        href={href}
        className={classes}
        style={style}
        aria-label={ariaLabel}
        onClick={onClick}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      className={classes}
      style={style}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  )
}
