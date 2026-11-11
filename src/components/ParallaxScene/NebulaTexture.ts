export type NebulaNoise = {
  scale: number
  warp: number
  density: number
  contrast: number
  stretchX: number
  stretchY: number
}

export type NebulaTextureConfig = {
  id: string
  seed: number
  colors: string[]
  noise: NebulaNoise
}

const cache = new Map<string, string>()

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)

  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

function noise(x: number, y: number, seed: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy

  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)

  const a = hash(ix, iy, seed)
  const b = hash(ix + 1, iy, seed)
  const c = hash(ix, iy + 1, seed)
  const d = hash(ix + 1, iy + 1, seed)

  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v
}

function fbm(x: number, y: number, seed: number) {
  let value = 0
  let amplitude = 0.5
  let total = 0

  for (let i = 0; i < 5; i++) {
    value += amplitude * noise(x, y, seed + i * 19)
    total += amplitude
    x *= 2.03
    y *= 2.03
    amplitude *= 0.5
  }

  return value / total
}

function rgb(hex: string) {
  const value = hex.replace('#', '')
  const n = parseInt(value, 16)

  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function samplePalette(colors: number[][], t: number) {
  const position = clamp(t) * (colors.length - 1)
  const i = Math.min(Math.floor(position), colors.length - 2)
  const f = position - i

  return [0, 1, 2].map((channel) => colors[i][channel] * (1 - f) + colors[i + 1][channel] * f)
}

export function generateNebulaTexture(config: NebulaTextureConfig, resolution = 320): string {
  const key = JSON.stringify([config, resolution])
  const cached = cache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = resolution
  canvas.height = resolution

  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const image = ctx.createImageData(resolution, resolution)
  const data = image.data
  const palette = config.colors.map(rgb)
  const { noise: settings, seed } = config

  for (let y = 0; y < resolution; y++) {
    for (let x = 0; x < resolution; x++) {
      const u = (x / (resolution - 1) - 0.5) * 2
      const v = (y / (resolution - 1) - 0.5) * 2

      const px = u * settings.scale * settings.stretchX
      const py = v * settings.scale * settings.stretchY

      // Two independent fields distort the sampling coordinates.
      const qx = fbm(px + 5.2, py + 1.3, seed)
      const qy = fbm(px + 8.3, py + 2.8, seed + 37)

      const wx = px + (qx - 0.5) * settings.warp
      const wy = py + (qy - 0.5) * settings.warp

      // A second warp produces more complex folds and eddies.
      const rx = fbm(wx + 1.7, wy + 9.2, seed + 71)
      const ry = fbm(wx + 8.3, wy + 2.8, seed + 103)

      const density = fbm(
        wx + (rx - 0.5) * settings.warp * 0.8,
        wy + (ry - 0.5) * settings.warp * 0.8,
        seed + 151,
      )

      // Irregular, elliptical silhouette.
      const edgeNoise = fbm(px * 0.65 + 12, py * 0.65 - 7, seed + 211)

      const radius = Math.hypot(u * (0.9 + edgeNoise * 0.35), v * (0.9 + edgeNoise * 0.35))

      const mask = 1 - smoothstep(0.38 + edgeNoise * 0.15, 1.05, radius)

      const gas = smoothstep(settings.density - 0.22, settings.density + 0.18, density)

      // Sharper noise creates dark absorption lanes.
      const dust = fbm(wx * 2.1 + 31, wy * 2.1 - 17, seed + 263)

      const absorption = 1 - smoothstep(0.55, 0.78, dust) * 0.65

      const shaped = Math.pow(clamp(gas * absorption), settings.contrast)

      const alpha = clamp(shaped * mask * 1.35)
      const color = samplePalette(palette, shaped)

      // Bright concentrations get a slightly hotter core.
      const highlight = Math.pow(shaped, 4) * 0.35

      const index = (y * resolution + x) * 4

      data[index] = Math.min(255, color[0] + 80 * highlight)
      data[index + 1] = Math.min(255, color[1] + 65 * highlight)
      data[index + 2] = Math.min(255, color[2] + 50 * highlight)
      data[index + 3] = Math.round(alpha * 255)
    }
  }

  ctx.putImageData(image, 0, 0)

  const url = canvas.toDataURL('image/png')
  cache.set(key, url)

  return url
}
