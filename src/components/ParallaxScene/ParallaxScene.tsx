'use client'

import { useEffect, useRef, useState } from 'react'

import { calculateTerrainLayout } from '@/lib/terrainScale'

import './ParallaxScene.scss'
import { GraphicsQuality } from './GraphicsQuality'
import { Sky } from './Sky'
import { Terrain } from './Terrain'

export function ParallaxScene() {
  const viewportRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)

  // One controller shared by the entire scene.
  const [graphics] = useState(() => new GraphicsQuality())
  const [graphicsReady, setGraphicsReady] = useState(false)

  useEffect(() => {
    const scene = sceneRef.current
    const viewport = viewportRef.current
    const page = scene?.parentElement
    if (!scene || !viewport || !page) return

    // Include touch-first devices that cross the mobile breakpoint in landscape.
    const mobile = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let target = 0
    let current = 0
    let frame = 0

    const animate = () => {
      current += (target - current) * 0.075
      if (Math.abs(target - current) < 0.1) current = target
      page.style.setProperty('--scene-scroll', `${current.toFixed(2)}px`)
      frame = current === target ? 0 : window.requestAnimationFrame(animate)
    }

    const readScroll = () => {
      target = Math.max(0, -scene.getBoundingClientRect().top)
      if (!frame && current !== target) frame = window.requestAnimationFrame(animate)
    }

    const updateLayout = () => {
      const nextWidth = mobile.matches ? viewport.clientWidth : window.innerWidth
      const nextHeight = mobile.matches ? viewport.clientHeight : window.innerHeight
      if (width === nextWidth && height === nextHeight) return

      width = nextWidth
      height = nextHeight
      page.toggleAttribute('data-scene-portrait', width <= 768 && height >= width)
      page.toggleAttribute('data-scene-short-landscape', height <= 500 && width > height)
      const { scale, bottomFactor } = calculateTerrainLayout(width, height)
      scene.style.setProperty('--terrain-scale', scale.toFixed(4))
      scene.style.setProperty('--terrain-bottom-factor', bottomFactor.toFixed(4))
    }

    const resizeDesktop = () => {
      updateLayout()
      if (!reducedMotion.matches) readScroll()
    }

    const updateMode = () => {
      const parallax = !mobile.matches && !reducedMotion.matches
      page.toggleAttribute('data-scene-mobile', mobile.matches)
      window.removeEventListener('scroll', readScroll)
      window.removeEventListener('resize', resizeDesktop)
      window.cancelAnimationFrame(frame)
      frame = 0

      if (!mobile.matches) window.addEventListener('resize', resizeDesktop)
      updateLayout()

      if (parallax) {
        current = target = Math.max(0, -scene.getBoundingClientRect().top)
        animate()
        window.addEventListener('scroll', readScroll, { passive: true })
      } else {
        current = target = 0
        page.style.removeProperty('--scene-scroll')
      }
    }

    const observer = new ResizeObserver(() => {
      if (mobile.matches) updateLayout()
    })
    observer.observe(viewport)
    mobile.addEventListener('change', updateMode)
    reducedMotion.addEventListener('change', updateMode)
    updateMode()
    graphics.start()
    setGraphicsReady(true)

    return () => {
      observer.disconnect()
      mobile.removeEventListener('change', updateMode)
      reducedMotion.removeEventListener('change', updateMode)
      window.removeEventListener('scroll', readScroll)
      window.removeEventListener('resize', resizeDesktop)
      window.cancelAnimationFrame(frame)
      page.style.removeProperty('--scene-scroll')
      page.removeAttribute('data-scene-mobile')
      page.removeAttribute('data-scene-portrait')
      page.removeAttribute('data-scene-short-landscape')
      graphics.stop()
    }
  }, [graphics])

  return (
    <div ref={sceneRef} className="parallax-scene" aria-hidden="true">
      <div ref={viewportRef} className="parallax-scene__viewport" />
      {graphicsReady && (
        <>
          <Sky graphics={graphics} />
          <Terrain graphics={graphics} />
        </>
      )}
    </div>
  )
}
