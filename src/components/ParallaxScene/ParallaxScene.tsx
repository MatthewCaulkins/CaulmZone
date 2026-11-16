'use client'

import { useEffect, useRef, useState } from 'react'

import './ParallaxScene.scss'
import { GraphicsQuality } from './GraphicsQuality'
import { Sky } from './Sky'
import { Terrain } from './Terrain'

export function ParallaxScene() {
  const sceneRef = useRef<HTMLDivElement>(null)

  // One controller shared by the entire scene.
  const [graphics] = useState(() => new GraphicsQuality())
  const [graphicsReady, setGraphicsReady] = useState(false)

  // Temp testing
  useEffect(() => {
    graphics.start()

    console.log(
      '[CaulmZone Graphics]',
      navigator.hardwareConcurrency,
      'logical processors →',
      graphics.currentTier,
    )

    setGraphicsReady(true)

    return () => graphics.stop()
  }, [graphics])

  useEffect(() => {
    // Select graphics quality once, before mounting Sky/Terrain.
    graphics.start()
    setGraphicsReady(true)

    return () => graphics.stop()
  }, [graphics])

  useEffect(() => {
    if (!graphicsReady) return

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
  }, [graphicsReady])

  return (
    <div ref={sceneRef} className="parallax-scene" aria-hidden="true">
      {graphicsReady && (
        <>
          <Sky graphics={graphics} />
          <Terrain sceneRef={sceneRef} graphics={graphics} />
        </>
      )}
    </div>
  )
}
