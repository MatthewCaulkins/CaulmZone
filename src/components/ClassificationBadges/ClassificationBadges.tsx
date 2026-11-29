import type { Project, Service, Technology } from '@/payload-types'

import { TechnologyIcon } from '@/components/ui/TechnologyIcon/TechnologyIcon'
import { ServiceIcon } from '@/components/ui/ServiceIcon/ServiceIcon'

import './ClassificationBadges.scss'

type ServiceBadgesProps = {
  services?: Project['services']
}

type TechnologyBadgesProps = {
  technologies?: Project['technologies']
  heading?: string
  divider?: boolean
}

export function ServiceBadges({ services }: ServiceBadgesProps) {
  const items = (services ?? []).filter(
    (item): item is Service => typeof item === 'object' && item !== null,
  )

  if (!items.length) return null

  return (
    <div className="classification-badges__services">
      {items.map((service) => (
        <ServiceIcon key={service.id} service={service} showLabel />
      ))}
    </div>
  )
}

export function TechnologyBadges({
  technologies,
  heading,
  divider = false,
}: TechnologyBadgesProps) {
  const items = (technologies ?? []).filter(
    (item): item is Technology => typeof item === 'object' && item !== null,
  )

  if (!items.length) return null

  return (
    <div
      className={[
        'classification-badges__technology-group',
        divider && 'classification-badges__technology-group--divider',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {heading && <h3>{heading}</h3>}

      <div className="classification-badges__technologies">
        {items.map((technology) => (
          <TechnologyIcon key={technology.id} technology={technology} />
        ))}
      </div>
    </div>
  )
}

type ClassificationBadgesProps = ServiceBadgesProps & TechnologyBadgesProps

export function ClassificationBadges({
  services,
  technologies,
  heading,
  divider,
}: ClassificationBadgesProps) {
  return (
    <>
      <ServiceBadges services={services} />

      <TechnologyBadges technologies={technologies} heading={heading} divider={divider} />
    </>
  )
}
