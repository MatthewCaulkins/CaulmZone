'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import './PortfolioShowcase.scss'

type PortfolioView = 'projects' | 'history'

type PortfolioShowcaseProps = {
  projects: ReactNode
  experience: ReactNode
}

export function PortfolioShowcase({ projects, experience }: PortfolioShowcaseProps) {
  const [view, setView] = useState<PortfolioView>('projects')

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash

      if (hash === '#projects') {
        setView('projects')
      } else if (hash === '#history') {
        setView('history')
      }
    }

    syncHash()

    window.addEventListener('hashchange', syncHash)

    return () => {
      window.removeEventListener('hashchange', syncHash)
    }
  }, [])

  // Leaving History clears any selected experience (including the mobile sheet,
  // which is portaled outside this panel), so it's fresh when revisited.
  useEffect(() => {
    if (view !== 'history') {
      window.dispatchEvent(new Event('caulmzone:history-closed'))
    }
  }, [view])

  return (
    <div className="portfolio-showcase">
      <div className="container scene-floating-content">
        <div className="portfolio-showcase__navigation" role="group" aria-label="Portfolio view">
          <button
            type="button"
            className="portfolio-showcase__button"
            aria-pressed={view === 'projects'}
            aria-controls="projects"
            onClick={() => setView('projects')}
          >
            Projects
          </button>

          <button
            type="button"
            className="portfolio-showcase__button"
            aria-pressed={view === 'history'}
            aria-controls="history"
            onClick={() => setView('history')}
          >
            History
          </button>
        </div>

        <div className="portfolio-showcase__stage">
          <section id="projects" className="portfolio-showcase__panel" hidden={view !== 'projects'}>
            {projects}
          </section>

          <section
            id="history"
            className={[
              'portfolio-showcase__panel',
              'portfolio-showcase__panel--history',
              view !== 'history' && 'portfolio-showcase__panel--ambient',
            ]
              .filter(Boolean)
              .join(' ')}
            inert={view !== 'history'}
            aria-hidden={view !== 'history'}
          >
            {experience}
          </section>
        </div>
      </div>
    </div>
  )
}
