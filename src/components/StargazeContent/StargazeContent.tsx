'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
}

export function StargazeContent({ children }: Props) {
  const [stargazing, setStargazing] = useState(false)

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('caulmzone:stargaze-changed', {
        detail: { active: stargazing },
      }),
    )
  }, [stargazing])

  useEffect(() => {
    const toggle = () => {
      setStargazing((current) => !current)
    }

    window.addEventListener('caulmzone:toggle-stargaze', toggle)

    return () => {
      window.removeEventListener('caulmzone:toggle-stargaze', toggle)
    }
  }, [])

  return (
    <div
      className={`home-page__content ${stargazing ? 'home-page__content--hidden' : ''}`}
      inert={stargazing}
      aria-hidden={stargazing}
    >
      {children}
    </div>
  )
}
