export type GraphicsTier = 'low' | 'medium' | 'high'
export type GraphicsMode = 'auto' | GraphicsTier

export type GraphicsSettings = {
  tier: GraphicsTier
  auroraFps: number
  auroraResolution: number
  auroraDpr: number
  meteorCount: number
  meteorSegments: number
  meteorDpr: number
  meteorDebris: number
}

export const GRAPHICS_PRESETS: Record<GraphicsTier, GraphicsSettings> = {
  high: {
    tier: 'high',
    auroraFps: 20,
    auroraResolution: 1,
    auroraDpr: 2,
    meteorCount: 1,
    meteorSegments: 8,
    meteorDpr: 2,
    meteorDebris: 1,
  },
  medium: {
    tier: 'medium',
    auroraFps: 15,
    auroraResolution: 0.5,
    auroraDpr: 1.5,
    meteorCount: 0.7,
    meteorSegments: 6,
    meteorDpr: 1.5,
    meteorDebris: 0.5,
  },
  low: {
    tier: 'low',
    auroraFps: 10,
    auroraResolution: 0.25,
    auroraDpr: 1,
    meteorCount: 0.4,
    meteorSegments: 4,
    meteorDpr: 1,
    meteorDebris: 0.2,
  },
}

type Listener = (settings: GraphicsSettings) => void

export class GraphicsQuality {
  private listeners = new Set<Listener>()

  private mode: GraphicsMode = 'auto'
  private tier: GraphicsTier = 'high'

  private frameTimes: number[] = []
  private lastFrame = 0
  private lastChange = 0
  private raf = 0

  private running = false

  get settings() {
    return GRAPHICS_PRESETS[this.tier]
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener)
    listener(this.settings)

    return () => {
      this.listeners.delete(listener)
    }
  }

  setMode(mode: GraphicsMode) {
    this.mode = mode

    if (mode !== 'auto') {
      this.setTier(mode)
    }
  }

  private setTier(tier: GraphicsTier) {
    if (tier === this.tier) return

    this.tier = tier
    this.lastChange = performance.now()
    this.frameTimes = []

    for (const listener of this.listeners) {
      listener(this.settings)
    }
  }

  private detectInitialTier(): GraphicsTier {
    const cores = navigator.hardwareConcurrency ?? 4
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4

    if (cores <= 2 || memory <= 2) return 'low'
    if (cores <= 4 || memory <= 4) return 'medium'

    return 'high'
  }

  start() {
    if (this.running) return

    this.running = true
    this.setTier(this.detectInitialTier())

    this.lastFrame = performance.now()
    this.lastChange = this.lastFrame

    const measure = (now: number) => {
      if (!this.running) return

      const dt = now - this.lastFrame
      this.lastFrame = now

      if (this.mode === 'auto' && !document.hidden) {
        if (dt > 0 && dt < 250) {
          this.frameTimes.push(dt)

          if (this.frameTimes.length > 180) {
            this.frameTimes.shift()
          }
        }

        if (this.frameTimes.length >= 120 && now - this.lastChange > 8000) {
          const average = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length

          const fps = 1000 / average

          if (fps < 40) {
            if (this.tier === 'high') {
              this.setTier('medium')
            } else if (this.tier === 'medium') {
              this.setTier('low')
            }
          } else if (fps > 57 && now - this.lastChange > 30000) {
            if (this.tier === 'low') {
              this.setTier('medium')
            } else if (this.tier === 'medium') {
              this.setTier('high')
            }
          }
        }
      }

      this.raf = requestAnimationFrame(measure)
    }

    this.raf = requestAnimationFrame(measure)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
    this.frameTimes = []
  }
}
