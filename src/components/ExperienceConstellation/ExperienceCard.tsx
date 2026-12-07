import type { Experience } from '@/payload-types'
import { X } from 'lucide-react'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { SceneArrow } from '@/components/SceneArrow/SceneArrow'
import { ClassificationBadges } from '@/components/ClassificationBadges/ClassificationBadges'

import './ExperienceCard.scss'

type ExperienceCardProps = {
  experience: Experience
  onClose?: () => void
}

const EMPLOYMENT_TYPES = {
  'full-time': 'Full-time',
  contract: 'Contract',
  freelance: 'Freelance',
  founder: 'Founder',
}

function formatYears(experience: Experience) {
  if (!experience.startDate) return null

  const start = new Date(experience.startDate).getUTCFullYear()

  if (experience.current) {
    return `${start} – Present`
  }

  if (!experience.endDate) {
    return `${start}`
  }

  const end = new Date(experience.endDate).getUTCFullYear()

  return start === end ? `${start}` : `${start} – ${end}`
}

function formatEducationYears(start?: number | null, end?: number | null) {
  if (start && end && start !== end) {
    return `${start} – ${end}`
  }

  return end || start || null
}

export function ExperienceCard({ experience, onClose }: ExperienceCardProps) {
  const isEducation = experience.experienceType === 'education'

  const logo = experience.logo && typeof experience.logo === 'object' ? experience.logo : null

  const years = formatYears(experience)

  return (
    <article
      className={['experience-card', isEducation && 'experience-card--education']
        .filter(Boolean)
        .join(' ')}
    >
      <header className="experience-card__header">
        {logo?.url && (
          <div className="experience-card__logo">
            <img src={logo.url} alt={logo.alt || `${experience.organization} logo`} />
          </div>
        )}

        <div className="experience-card__identity">
          <span className="eyebrow">{experience.organization}</span>

          <h3>{experience.role}</h3>

          {!isEducation && (
            <div className="experience-card__metadata">
              {years && <span>{years}</span>}

              {experience.employmentType && (
                <>
                  {years && <span aria-hidden="true">·</span>}

                  <span>{EMPLOYMENT_TYPES[experience.employmentType]}</span>
                </>
              )}
            </div>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            className="experience-card__close"
            onClick={onClose}
            aria-label="Close experience"
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </header>

      {isEducation && (
        <div className="experience-card__education">
          {experience.education?.map((record, index) => {
            const schoolLogo = record.logo && typeof record.logo === 'object' ? record.logo : null

            const educationYears = record.showYears
              ? formatEducationYears(record.startYear, record.endYear)
              : null

            return (
              <section key={record.id ?? index} className="experience-card__education-record">
                <div className="experience-card__education-header">
                  {schoolLogo?.url && (
                    <div className="experience-card__education-logo">
                      <img src={schoolLogo.url} alt={schoolLogo.alt || record.institution} />
                    </div>
                  )}

                  <div className="experience-card__education-identity">
                    <span className="eyebrow">{record.institution}</span>

                    <h4>{record.degree}</h4>

                    {record.concentration && (
                      <p className="experience-card__concentration">{record.concentration}</p>
                    )}

                    {educationYears && (
                      <span className="experience-card__metadata">{educationYears}</span>
                    )}
                  </div>
                </div>

                {record.description && <p>{record.description}</p>}

                {!!record.distinctions?.length && (
                  <ul className="experience-card__distinctions">
                    {record.distinctions.map((distinction, i) => (
                      <li key={distinction.id ?? i}>{distinction.title}</li>
                    ))}
                  </ul>
                )}

                {record.url && <SceneArrow href={record.url} text="Visit School" external />}
              </section>
            )
          })}
        </div>
      )}

      <ClassificationBadges services={experience.services} technologies={experience.technologies} />

      {experience.description ? (
        <div className="experience-card__description">
          <RichText data={experience.description} />
        </div>
      ) : experience.summary ? (
        <p className="experience-card__description">{experience.summary}</p>
      ) : null}

      {experience.url && (
        <div className="experience-card__actions">
          <SceneArrow href={experience.url} text="Visit Site" external />
        </div>
      )}
    </article>
  )
}
