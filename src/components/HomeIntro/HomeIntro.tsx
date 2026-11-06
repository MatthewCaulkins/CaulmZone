'use client'

import { useEffect, useState } from 'react'

import './HomeIntro.scss'

type IntroState = 'visible' | 'exiting' | 'hidden'

export function HomeIntro() {
  const [state, setState] = useState<IntroState>('visible')

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Only play the intro once per tab session.
    const alreadyPlayed = sessionStorage.getItem('caulm-intro-played')

    if (reducedMotion || alreadyPlayed) {
      setState('hidden')
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const INTRO_HOLD = 3000
    const INTRO_FADE = 1500
    const INTRO_TOTAL = INTRO_HOLD + INTRO_FADE

    // Inside the existing effect:
    const exitTimer = window.setTimeout(() => {
      setState('exiting')
    }, INTRO_HOLD)

    const finishTimer = window.setTimeout(() => {
      setState('hidden')
      document.body.style.overflow = previousOverflow
      sessionStorage.setItem('caulm-intro-played', 'true')
    }, INTRO_TOTAL)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(finishTimer)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  if (state === 'hidden') return null

  return (
    <div
      className={['home-intro', state === 'exiting' ? 'home-intro--exiting' : '']
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      <div className="home-intro__content">
        <h1>Ideas start here.</h1>

        <img src="/scene/logo.png" alt="" className="home-intro__logo" draggable={false} />
      </div>
    </div>
  )
}
