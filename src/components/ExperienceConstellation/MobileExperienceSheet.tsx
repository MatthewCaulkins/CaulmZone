'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import type { Experience } from '@/payload-types'
import { ExperienceCard } from './ExperienceCard'

import './MobileExperienceSheet.scss'

type Props = {
  experience: Experience
  onClose: () => void
}

export function MobileExperienceSheet({ experience, onClose }: Props) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  if (!mounted) return null

  return createPortal(
    <aside
      className="mobile-experience-sheet"
      aria-label={`${experience.organization} experience`}
      style={{
        borderTopColor: experience.stargazer?.color ?? 'var(--theme-primary-light)',
      }}
    >
      <div className="mobile-experience-sheet__toolbar">
        <span className="mobile-experience-sheet__handle" aria-hidden="true" />

        <button
          type="button"
          className="mobile-experience-sheet__close"
          onClick={onClose}
          aria-label="Close experience"
        >
          ×
        </button>
      </div>

      <div className="mobile-experience-sheet__content">
        <ExperienceCard experience={experience} />
      </div>
    </aside>,
    document.body,
  )
}
