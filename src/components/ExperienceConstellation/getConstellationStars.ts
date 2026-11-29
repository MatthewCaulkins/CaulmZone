import type { Experience } from '@/payload-types'
import type { AmbientStar } from '../ParallaxScene/AmbientStars'

export function getConstellationStars(
  experience: Experience,
  constellationRect: DOMRect,
  canvasRect: DOMRect,
): AmbientStar[] {
  if (!canvasRect.width || !canvasRect.height) {
    return []
  }

  const stars = experience.stargazer?.stars ?? []

  return stars.map((star, index) => {
    const x = constellationRect.left - canvasRect.left + (star.x / 100) * constellationRect.width

    const y = constellationRect.top - canvasRect.top + (star.y / 100) * constellationRect.height

    return {
      id: index,
      x: (x / canvasRect.width) * 100,
      y: (y / canvasRect.height) * 100,

      size: star.size ?? 1,
      opacity: 0.85,
      duration: 4 + (index % 5),
      delay: index * 0.7,

      color: '#ffffff',
      fixed: true,
    }
  })
}
