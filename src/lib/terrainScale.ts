export function calculateTerrainLayout(width: number, height: number) {
  if (width <= 0 || height <= 0) {
    return { scale: 1, bottomFactor: 1 }
  }

  const ratio = width / height

  if (ratio < 2) {
    // Calibrated from your 386x858 test:
    // approximately 4.3x width at ratio 0.45.
    const scale = Math.pow(2 / ratio, 0.97)

    // Progressively reduce the bottom correction
    // as the terrain grows in portrait.
    const bottomFactor = Math.max(0.5, 0.5 + 0.5 * ((ratio - 0.45) / 1.55))

    return {
      scale: Math.max(1, scale),
      bottomFactor: Math.min(1, bottomFactor),
    }
  }

  if (ratio > 2.5) {
    // Increase width for unusually wide/short screens.
    const scale = Math.min(2.5, 1 + (ratio - 2.5) * 0.3)

    return {
      scale,
      bottomFactor: 0,
    }
  }

  return { scale: 1, bottomFactor: 1 }
}
