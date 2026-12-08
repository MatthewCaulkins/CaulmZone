'use client'

import type { CSSProperties, MouseEvent } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Experience } from '@/payload-types'
import { Constellation } from './Constellation'
import { ExperienceCard } from './ExperienceCard'
import { MobileExperienceSheet } from './MobileExperienceSheet'

import './ExperienceConstellation.scss'

type ExperienceConstellationProps = {
  experiences: Experience[]
}

export function ExperienceConstellation({ experiences }: ExperienceConstellationProps) {
  const [selectedId, setSelectedId] = useState<Experience['id'] | null>(null)

  const sheetRef = useRef<HTMLElement>(null)
  const selectedTrigger = useRef<HTMLButtonElement | null>(null)

  const closeExperience = useCallback(() => {
    setSelectedId(null)
    selectedTrigger.current?.focus({ preventScroll: true })
  }, [])

  function selectExperience(event: MouseEvent<HTMLButtonElement>, id: Experience['id']) {
    if (selectedId === id) {
      setSelectedId(null)
      return
    }

    selectedTrigger.current = event.currentTarget
    setSelectedId(id)
  }

  const selectedExperience = experiences.find((experience) => experience.id === selectedId)
  const activeId = selectedExperience?.id

  useEffect(() => {
    const trigger = selectedTrigger.current
    if (activeId == null || !trigger) return

    const viewport = window.visualViewport
    const viewportTop = viewport?.offsetTop ?? 0
    const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight)
    let top = viewportTop
    let bottom = viewportBottom

    const sheet = sheetRef.current
    if (sheet?.offsetHeight) {
      const header = document.querySelector<HTMLElement>('.site-header')
      if (header && getComputedStyle(header).visibility === 'visible') {
        top = Math.max(top, header.getBoundingClientRect().bottom)
      }

      // The layout position excludes the sheet's slide-in transform.
      bottom = Math.min(bottom, sheet.offsetTop)
    }

    const targetCenter = top < bottom ? (top + bottom) / 2 : (viewportTop + viewportBottom) / 2
    const bounds = trigger.getBoundingClientRect()
    const constellationCenter = bounds.top + bounds.height / 2
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.scrollBy({
      top: constellationCenter - targetCenter,
      behavior: reducedMotion ? 'instant' : 'smooth',
    })
  }, [activeId])

  const cardLayout = selectedExperience?.stargazer?.card

  const cardStyle = {
    '--card-x': `${cardLayout?.x ?? 50}%`,
    '--card-y': `${cardLayout?.y ?? 65}%`,
    '--card-width': `${cardLayout?.width ?? 40}%`,
    '--card-offset':
      cardLayout?.alignment === 'left'
        ? '0%'
        : cardLayout?.alignment === 'right'
          ? '-100%'
          : '-50%',
  } as CSSProperties

  useEffect(() => {
    const handleStargaze = (event: Event) => {
      const { active } = (event as CustomEvent<{ active: boolean }>).detail

      if (active) {
        setSelectedId(null)
      }
    }

    // Deselect without restoring focus: the trigger is inside the now-inert panel.
    const handleHistoryClosed = () => {
      selectedTrigger.current = null
      setSelectedId(null)
    }

    window.addEventListener('caulmzone:stargaze-changed', handleStargaze)
    window.addEventListener('caulmzone:history-closed', handleHistoryClosed)

    return () => {
      window.removeEventListener('caulmzone:stargaze-changed', handleStargaze)
      window.removeEventListener('caulmzone:history-closed', handleHistoryClosed)
    }
  }, [])

  if (!experiences.length) {
    return (
      <div className="experience-constellation">
        <div className="experience-constellation__empty">
          <span className="eyebrow">Experience</span>
          <h2>A constellation in the making.</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="experience-constellation">
      <p
        className={[
          'experience-constellation__hint',
          selectedExperience && 'experience-constellation__hint--hidden',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-hidden={!!selectedExperience}
      >
        Select a constellation to explore my experience.
      </p>
      <div
        className="experience-constellation__sky"
        role="group"
        aria-label="Experience constellations"
      >
        {experiences.map((experience) => (
          <Constellation
            key={experience.id}
            experience={experience}
            selected={selectedId === experience.id}
            onSelect={(event) => selectExperience(event, experience.id)}
          />
        ))}
      </div>

      <div
        className={[
          'experience-constellation__details',
          selectedExperience && 'experience-constellation__details--selected',
        ]
          .filter(Boolean)
          .join(' ')}
        style={cardStyle}
        aria-live="polite"
      >
        {selectedExperience && (
          <div key={selectedExperience.id} className="experience-constellation__reveal">
            <ExperienceCard experience={selectedExperience} onClose={closeExperience} />
          </div>
        )}
      </div>

      {selectedExperience && (
        <MobileExperienceSheet
          experience={selectedExperience}
          onClose={closeExperience}
          sheetRef={sheetRef}
        />
      )}
    </div>
  )
}
