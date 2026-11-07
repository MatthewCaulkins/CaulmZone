'use client'

import { useEffect, useState } from 'react'

import './HomeIntro.scss'

type IntroState = 'checking' | 'visible' | 'exiting' | 'hidden'
const INTRO_KEY = 'caulmzone-intro-seen'

export function HomeIntro() {
  const [state, setState] = useState<IntroState>('checking')

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const alreadyPlayed = sessionStorage.getItem(INTRO_KEY) === 'true'

    if (reducedMotion || alreadyPlayed) {
      setState('hidden')
      return
    }

    // Remove any hash without reloading the page.
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      )
    }

    // Prevent the browser from restoring an old scroll position.
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'

    window.scrollTo({ top: 0, behavior: 'instant' })
    setState('visible')

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const INTRO_HOLD = 3000
    const CONTENT_FADE = 1100
    const BACKGROUND_FADE = 1500

    const exitTimer = window.setTimeout(() => {
      setState('exiting')
    }, INTRO_HOLD)

    const finishTimer = window.setTimeout(
      () => {
        sessionStorage.setItem(INTRO_KEY, 'true')
        window.dispatchEvent(new Event('caulmzone:intro-complete'))

        setState('hidden')
        document.body.style.overflow = previousOverflow
      },
      INTRO_HOLD + CONTENT_FADE + BACKGROUND_FADE,
    )

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(finishTimer)
      document.body.style.overflow = previousOverflow
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [])

  if (state === 'hidden') return null

  return (
    <div
      className={`home-intro ${state === 'exiting' ? 'home-intro--exiting' : ''}`}
      aria-hidden="true"
    >
      <div className="home-intro__content">
        <h1>Caulm</h1>
        <img src="/scene/logo.svg" alt="" className="home-intro__logo" draggable={false} />
      </div>
    </div>
  )
}
