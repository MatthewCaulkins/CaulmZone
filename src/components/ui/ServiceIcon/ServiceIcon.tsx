import { Code2 } from 'lucide-react'

import type { Service } from '@/payload-types'

import { serviceIcons } from './serviceIcons'
import './ServiceIcon.scss'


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
