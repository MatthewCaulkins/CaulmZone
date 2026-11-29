'use client'

import type { CSSProperties } from 'react'
import { useState, useEffect } from 'react'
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

  const selectedExperience = experiences.find((experience) => experience.id === selectedId)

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

    window.addEventListener('caulmzone:stargaze-changed', handleStargaze)

    return () => {
      window.removeEventListener('caulmzone:stargaze-changed', handleStargaze)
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
            onSelect={() =>
              setSelectedId((previous) => (previous === experience.id ? null : experience.id))
            }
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
            <ExperienceCard experience={selectedExperience} />
          </div>
        )}
      </div>

      {selectedExperience && (
        <MobileExperienceSheet
          experience={selectedExperience}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}
