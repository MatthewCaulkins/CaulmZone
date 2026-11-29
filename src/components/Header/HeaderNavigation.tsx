'use client'

import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

import type { MouseEvent } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { MusicPlayer } from '../MusicPlayer/MusicPlayer'

const navigation = [
  { label: 'Experience', sectionId: 'experience' },
  // { label: 'Sketchbook', sectionId: 'sketchbook' },
  { label: 'Contact', sectionId: 'contact' },
]

export function HeaderNavigation() {
  const [introComplete, setIntroComplete] = useState(false)

  useEffect(() => {
    const checkIntro = () => {
      setIntroComplete(sessionStorage.getItem('caulmzone-intro-seen') === 'true')
    }

    checkIntro()

    window.addEventListener('caulmzone:intro-complete', checkIntro)

    return () => {
      window.removeEventListener('caulmzone:intro-complete', checkIntro)
    }
  }, [])

  const pathname = usePathname()
  const isHome = pathname === '/'

  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const updateScroll = () => {
      setScrolled(window.scrollY > 32)
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })

    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', onEscape)

    return () => window.removeEventListener('keydown', onEscape)
  }, [menuOpen])

  const [stargazing, setStargazing] = useState(false)

  useEffect(() => {
    const handleChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ active: boolean }>
      setStargazing(customEvent.detail.active)
    }

    window.addEventListener('caulmzone:stargaze-changed', handleChange)

    return () => {
      window.removeEventListener('caulmzone:stargaze-changed', handleChange)
    }
  }, [])

  useEffect(() => {
    if (pathname !== '/') {
      setStargazing(false)
    }
  }, [pathname])

  const hasSurface = !isHome || scrolled || menuOpen

  function navigateToTop(event: MouseEvent<HTMLAnchorElement>) {
    setMenuOpen(false)

    if (!isHome) return

    event.preventDefault()

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    })

    window.history.replaceState(window.history.state, '', '/')
  }

  function navigateToSection(event: MouseEvent<HTMLAnchorElement>, sectionId: string) {
    setMenuOpen(false)

    // Let Next.js navigate to /#section from other routes.
    if (!isHome) return

    event.preventDefault()

    const section = document.getElementById(sectionId)
    if (!section) return

    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
      block: 'start',
    })

    window.history.replaceState(window.history.state, '', `/#${sectionId}`)
  }

  return (
    <header
      className={[
        'site-header',
        !introComplete ? 'site-header--hidden' : '',
        hasSurface ? 'site-header--solid' : 'site-header--transparent',
        menuOpen ? 'site-header--menu-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="site-header__inner">
        <Link
          href="/"
          className="site-header__brand"
          aria-label="Caulm home"
          onClick={navigateToTop}
        >
          <span>CAULM</span>
          <small>LLC</small>
        </Link>

        <button
          className="site-header__toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="site-header-navigation"
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav
          id="site-header-navigation"
          className={`site-header__nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
        >
          {navigation.map((item) => (
            <Link
              key={item.sectionId}
              href={`/#${item.sectionId}`}
              onClick={(event) => navigateToSection(event, item.sectionId)}
            >
              {item.label}
            </Link>
          ))}

          <MusicPlayer />

          {pathname === '/' && (
            <button
              type="button"
              className={`header__stargaze-toggle ${
                stargazing ? 'header__stargaze-toggle--active' : ''
              }`}
              onClick={() => {
                window.dispatchEvent(new CustomEvent('caulmzone:toggle-stargaze'))
              }}
              aria-pressed={stargazing}
              aria-label={stargazing ? 'Exit Stargaze mode' : 'Enter Stargaze mode'}
              title={stargazing ? 'Exit Stargaze' : 'Stargaze'}
            >
              {stargazing ? <Eye size={19} /> : <EyeOff size={19} />}
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
