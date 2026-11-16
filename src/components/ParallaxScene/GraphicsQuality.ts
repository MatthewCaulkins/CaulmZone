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
  cloudMultiplier: number
  cometTrailMultiplier: number
  cometParticleMultiplier: number
  cometDpr: number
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
    cloudMultiplier: 1,
    cometTrailMultiplier: 1,
    cometParticleMultiplier: 1,
    cometDpr: 1.25,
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
    cloudMultiplier: 0.6,
    cometTrailMultiplier: 0.65,
    cometParticleMultiplier: 0.5,
    cometDpr: 1,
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
    cloudMultiplier: 0.3,
    cometTrailMultiplier: 0.4,
    cometParticleMultiplier: 0.2,
    cometDpr: 1,
  },
}

type Listener = (settings: GraphicsSettings) => void

export class GraphicsQuality {
  private listeners = new Set<Listener>()

  private mode: GraphicsMode = 'auto'
  private tier: GraphicsTier = 'high'

  get settings() {
    return GRAPHICS_PRESETS[this.tier]
  }

  get currentTier() {
    return this.tier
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

    if (mode === 'auto') {
      this.setTier(this.detectTier())
    } else {
      this.setTier(mode)
    }
  }

  private setTier(tier: GraphicsTier) {
    if (tier === this.tier) return

    this.tier = tier

    for (const listener of this.listeners) {
      listener(this.settings)
    }
  }

  private detectTier(): GraphicsTier {
    if (typeof navigator === 'undefined') return 'medium'

    const cores = navigator.hardwareConcurrency ?? 4

    if (cores >= 12) return 'high'
    if (cores >= 6) return 'medium'

    return 'low'
  }

  start() {
    this.setMode(this.mode)
  }

  stop() {
    // No continuous monitoring required.
  }
}
