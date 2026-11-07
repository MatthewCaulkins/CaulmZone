'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import type { SkyDirector } from './SkyDirector'

type Ember = {
  x: number
  y: number
  size: number
  delay: number
  color: string
}

type Pulse = {
  id: number
  x: number
  y: number
  intensity: number
  duration: number
  embers: Ember[]
}

const EMBER_COLORS = ['#ffffff', '#d9b7ff', '#8ecbff', '#ffc9ed', '#a6ffe8']

function createEmbers(): Ember[] {
  return Array.from({ length: 55 }, () => {
    const angle = Math.random() * Math.PI * 2
    const radius = Math.sqrt(Math.random()) * 38

    return {
      x: 50 + Math.cos(angle) * radius,
      y: 50 + Math.sin(angle) * radius,
      size: 0.8 + Math.random() * 2.2,
      delay: Math.random() * 0.35,
      color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
    }
  })
}

export function NebulaPulse({ director }: { director: SkyDirector }) {
  const [pulse, setPulse] = useState<Pulse | null>(null)

  useEffect(() => {
    return director.subscribe((event) => {
      if (event.type !== 'nebula-pulse') return

      setPulse({
        id: performance.now(),
        x: 15 + Math.random() * 70,
        y: 10 + Math.random() * 50,
        intensity: event.intensity,
        duration: event.duration,
        embers: createEmbers(),
      })
    })
  }, [director])

  return (
    <div className="parallax-scene__nebula-events" aria-hidden="true">
      {pulse && (
        <div
          key={pulse.id}
          className="parallax-scene__nebula-pulse"
          style={
            {
              '--pulse-x': `${pulse.x}%`,
              '--pulse-y': `${pulse.y}%`,
              '--pulse-intensity': pulse.intensity,
              '--pulse-duration': `${pulse.duration}ms`,
            } as CSSProperties
          }
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) {
              setPulse((current) => (current?.id === pulse.id ? null : current))
            }
          }}
        >
          {pulse.embers.map((ember, index) => (
            <span
              key={index}
              className="parallax-scene__nebula-ember"
              style={
                {
                  '--ember-x': `${ember.x}%`,
                  '--ember-y': `${ember.y}%`,
                  '--ember-size': `${ember.size}px`,
                  '--ember-delay': `${ember.delay * pulse.duration}ms`,
                  '--ember-color': ember.color,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
