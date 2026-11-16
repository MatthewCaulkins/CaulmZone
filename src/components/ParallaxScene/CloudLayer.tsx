'use client'

import { useEffect, useRef } from 'react'
import type { GraphicsQuality } from './GraphicsQuality'

type CloudDepth = 'far' | 'mid' | 'close'

type Cloud = {
  element: HTMLImageElement
  awake: boolean
  x: number
  y: number
  width: number
  speed: number
  opacity: number
}

type LayerConfig = {
  assets: string[]
  poolSize: number
  maxActive: number
  speed: [number, number]
  width: [number, number]
  opacity: [number, number]
  spawnInterval: [number, number]
  yRange: [number, number]
}

const CONFIG: Record<CloudDepth, LayerConfig> = {
  far: {
    assets: [
      '/scene/cirrus1.png',
      '/scene/cirrus2.png',
      '/scene/cirrus3.png',
      '/scene/cirrus4.png',
      '/scene/cirrocumulus1.png',
      '/scene/cirrocumulus2.png',
    ],
    poolSize: 40,
    maxActive: 30,
    speed: [4, 8],
    width: [180, 230],
    opacity: [0.3, 0.45],
    spawnInterval: [7000, 14000],
    yRange: [40, 45],
  },
  mid: {
    assets: [
      '/scene/cumulus1.png',
      '/scene/cumulus2.png',
      '/scene/cumulus3.png',
      '/scene/cumulus4.png',
      '/scene/cumulus5.png',
      '/scene/cirrocumulus1.png',
      '/scene/cirrocumulus2.png',
    ],
    poolSize: 38,
    maxActive: 25,
    speed: [10, 18],
    width: [200, 270],
    opacity: [0.5, 0.62],
    spawnInterval: [9000, 17000],
    yRange: [43, 52],
  },
  close: {
    assets: [
      '/scene/cumulus1.png',
      '/scene/cumulus2.png',
      '/scene/cumulus3.png',
      '/scene/cumulus4.png',
      '/scene/cumulus5.png',
    ],
    poolSize: 25,
    maxActive: 15,
    speed: [20, 35],
    width: [250, 350],
    opacity: [0.5, 0.75],
    spawnInterval: [14000, 25000],
    yRange: [50, 60],
  },
}

const MOBILE_BREAKPOINT = 768

const MOBILE_MAX_ACTIVE: Record<CloudDepth, number> = {
  far: 7,
  mid: 6,
  close: 3,
}

const random = (min: number, max: number) => min + Math.random() * (max - min)

const choose = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)]

export function CloudLayer({ depth, graphics }: { depth: CloudDepth; graphics: GraphicsQuality }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const config = CONFIG[depth]
    const clouds: Cloud[] = []

    let width = container.clientWidth
    let height = container.clientHeight
    let lastTime = performance.now()
    let nextSpawn = lastTime + random(1000, 4000)
    let timer: ReturnType<typeof setInterval> | undefined

    const getMaxActive = () => {
      const baseMax =
        window.innerWidth < MOBILE_BREAKPOINT ? MOBILE_MAX_ACTIVE[depth] : config.maxActive

      return Math.max(1, Math.floor(baseMax * graphics.settings.cloudMultiplier))
    }

    let maxActive = getMaxActive()

    // Preload the textures.
    for (const src of config.assets) {
      const image = new Image()
      image.src = src
    }

    // Allocate the pool once.
    for (let i = 0; i < config.poolSize; i++) {
      const element = document.createElement('img')

      element.className = 'parallax-scene__cloud'
      element.alt = ''
      element.draggable = false
      element.decoding = 'async'
      element.style.visibility = 'hidden'

      container.appendChild(element)

      clouds.push({
        element,
        awake: false,
        x: 0,
        y: 0,
        width: 0,
        speed: 0,
        opacity: 0,
      })
    }

    const spawn = (initial = false) => {
      const active = clouds.filter((cloud) => cloud.awake)

      if (active.length >= maxActive) return

      const cloud = clouds.find((cloud) => !cloud.awake)
      if (!cloud) return

      const scale = window.innerWidth < MOBILE_BREAKPOINT ? 0.7 : 1

      cloud.width = random(...config.width) * scale
      cloud.speed = random(...config.speed)
      cloud.opacity = random(...config.opacity)

      cloud.x = initial
        ? random(0, Math.max(0, width - cloud.width))
        : -cloud.width - random(20, 120)
      cloud.y = height * random(config.yRange[0] / 100, config.yRange[1] / 100)

      cloud.element.src = choose(config.assets)
      cloud.element.style.width = `${cloud.width}px`
      cloud.element.style.opacity = `${cloud.opacity}`
      cloud.element.style.transform = `translate3d(${cloud.x}px, ${cloud.y}px, 0)`
      cloud.element.style.visibility = 'visible'

      cloud.awake = true
    }

    // Populate the sky on first load.
    for (let i = 0; i < Math.floor(maxActive * 0.75); i++) {
      spawn(true)
    }

    const update = () => {
      if (document.hidden) {
        lastTime = performance.now()
        return
      }

      const now = performance.now()
      const dt = Math.min(now - lastTime, 100)
      lastTime = now

      for (const cloud of clouds) {
        if (!cloud.awake) continue

        cloud.x += (cloud.speed * dt) / 1000

        cloud.element.style.transform = `translate3d(${cloud.x}px, ${cloud.y}px, 0)`

        if (cloud.x > width + 100) {
          cloud.awake = false
          cloud.element.style.visibility = 'hidden'
        }
      }

      if (now >= nextSpawn) {
        spawn()
        nextSpawn = now + random(...config.spawnInterval)
      }
    }

    const resize = () => {
      width = container.clientWidth
      height = container.clientHeight

      const newMaxActive = getMaxActive()

      if (newMaxActive === maxActive) return

      maxActive = newMaxActive

      const active = clouds.filter((cloud) => cloud.awake)
      const excess = active.length - maxActive

      if (excess > 0) {
        // Remove excess clouds when switching to mobile.
        for (let i = 0; i < excess; i++) {
          const cloud = active[i]

          cloud.awake = false
          cloud.element.style.visibility = 'hidden'
        }
      } else {
        // Add clouds when switching back to desktop.
        const needed = Math.floor(maxActive * 0.75) - active.length

        for (let i = 0; i < needed; i++) {
          spawn(true)
        }
      }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(container)

    window.addEventListener('resize', resize)

    timer = setInterval(update, 50)

    return () => {
      if (timer) clearInterval(timer)
      observer.disconnect()
      window.removeEventListener('resize', resize)

      for (const cloud of clouds) {
        cloud.element.remove()
      }
    }
  }, [depth, graphics])

  return (
    <div
      ref={containerRef}
      className={`parallax-scene__clouds parallax-scene__clouds--${depth}`}
      aria-hidden="true"
    />
  )
}
