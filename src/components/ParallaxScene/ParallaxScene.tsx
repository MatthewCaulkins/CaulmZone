'use client'

import { useEffect, useRef } from 'react'

import './ParallaxScene.scss'
import { Sky } from './Sky'
import { Terrain } from './Terrain'

export function ParallaxScene() {
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let target = 0
    let current = 0
    let frame = 0

    // Smaller = smoother, but more delayed.
    const damping = 0.075

    const readScroll = () => {
      const rect = scene.getBoundingClientRect()
      target = Math.max(0, -rect.top)
    }

    const animate = () => {
      if (motionQuery.matches) {
        current = 0
        scene.parentElement?.style.setProperty('--scene-scroll', '0px')
      } else {
        current += (target - current) * damping

        if (Math.abs(target - current) < 0.1) {
          current = target
        }

        scene.parentElement?.style.setProperty('--scene-scroll', `${current.toFixed(2)}px`)
      }

      frame = window.requestAnimationFrame(animate)
    }

    readScroll()
    current = target
    animate()

    window.addEventListener('scroll', readScroll, { passive: true })
    window.addEventListener('resize', readScroll)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', readScroll)
      window.removeEventListener('resize', readScroll)
    }
  }, [])

  return (
    <div ref={sceneRef} className="parallax-scene" aria-hidden="true">
      <Sky />
      <Terrain sceneRef={sceneRef} />
    </div>
  )
}
