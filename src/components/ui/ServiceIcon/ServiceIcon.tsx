import {
  BookOpen,
  Box,
  Brush,
  ChartNoAxesCombined,
  Code2,
  Gamepad2,
  Paintbrush,
  Palette,
  PanelsTopLeft,
  Presentation,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

import type { Service } from '@/payload-types'

import './ServiceIcon.scss'

const serviceIcons: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  box: Box,
  brush: Brush,
  'chart-no-axes-combined': ChartNoAxesCombined,
  'code-2': Code2,
  'gamepad-2': Gamepad2,
  paintbrush: Paintbrush,
  palette: Palette,
  'panels-top-left': PanelsTopLeft,
  presentation: Presentation,
  workflow: Workflow,
}

type ServiceIconProps = {
  service: Service
  showLabel?: boolean
}

export function ServiceIcon({ service, showLabel = false }: ServiceIconProps) {
  const Icon = serviceIcons[service.iconName ?? ''] ?? Code2

  return (
    <span className="service-icon" title={service.name} aria-label={service.name}>
      <Icon className="service-icon__symbol" size={20} strokeWidth={1.7} aria-hidden="true" />

      {showLabel && <span className="service-icon__label">{service.name}</span>}
    </span>
  )
}
