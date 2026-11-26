'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react'

import { SceneArrow } from '../SceneArrow/SceneArrow'

import type { Media, Project, Service, Technology } from '@/payload-types'
import { TechnologyIcon } from '@/components/ui/TechnologyIcon/TechnologyIcon'
import { ServiceIcon } from '@/components/ui/ServiceIcon/ServiceIcon'

import './ProjectView.scss'

import { RichText } from '@payloadcms/richtext-lexical/react'
import { HomeIntro } from '@/components/HomeIntro/HomeIntro'

type Props = {
  project: Project
}

type Feature = NonNullable<Project['features']>[number]
type GalleryItem = NonNullable<Feature['gallery']>[number]

function getMedia(value: number | Media | null | undefined): Media | null {
  return value && typeof value === 'object' ? value : null
}

function getURL(value: number | Media | null | undefined) {
  return getMedia(value)?.url ?? null
}

function ProjectVideo({ src, poster, active }: { src: string; poster?: string; active: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (active && !paused && !reducedMotion) {
      void video.play().catch(() => {
        // Playback can be blocked by browser settings.
      })
    } else {
      video.pause()
    }
  }, [active, paused, src])

  return (
    <div className="project-view__video">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Project demonstration video"
      />

      <button
        type="button"
        className="project-view__playback"
        onClick={() => setPaused((current) => !current)}
        aria-label={paused ? 'Play video' : 'Pause video'}
      >
        {paused ? <Play size={18} /> : <Pause size={18} />}
      </button>
    </div>
  )
}

function ProjectMedia({ item, poster }: { item: GalleryItem; poster?: string }) {
  const url = getURL(item.asset)

  if (!url) {
    return <div className="project-view__media-empty">Media unavailable</div>
  }

  if (item.type === 'video') {
    return <ProjectVideo key={url} src={url} poster={getURL(item.thumbnail) ?? poster} active />
  }

  if (item.type === 'image') {
    return (
      <img
        src={url}
        alt={getMedia(item.asset)?.alt ?? item.caption ?? ''}
        className="project-view__media-image"
      />
    )
  }

  return <div className="project-view__media-empty">3D model viewer coming soon</div>
}

export function ProjectView({ project }: Props) {
  const features = project.features ?? []
  type OverviewTab = 'overview' | 'challenge' | 'solution' | 'results'
  type DetailsTab = 'details' | 'highlights'

  const [featureIndex, setFeatureIndex] = useState(-1)
  const [mediaIndex, setMediaIndex] = useState(0)
  const [detailsTab, setDetailsTab] = useState<DetailsTab>('details')
  const [overviewTab, setOverviewTab] = useState<OverviewTab>('overview')

  function selectFeature(index: number) {
    setFeatureIndex(index)
    setMediaIndex(0)
    setDetailsTab('details')
    setOverviewTab('overview')
  }

  const overviewTabs = [
    { id: 'overview', label: 'Overview', content: project.overview },
    { id: 'challenge', label: 'Challenge', content: project.challenge },
    { id: 'solution', label: 'Solution', content: project.solution },
    { id: 'results', label: 'Results', content: project.results },
  ] as const

  const activeOverview = overviewTabs.find((tab) => tab.id === overviewTab)
  const selectedFeature = features[featureIndex] ?? null
  const gallery = selectedFeature?.gallery ?? []
  const selectedMedia = gallery[mediaIndex] ?? null

  const poster = getURL(project.heroImage) ?? undefined

  const services = (project.services ?? []).filter(
    (item): item is Service => typeof item === 'object' && item !== null,
  )

  const technologies = (project.technologies ?? []).filter(
    (item): item is Technology => typeof item === 'object' && item !== null,
  )

  function changeMedia(direction: number) {
    setMediaIndex((current) => (current + direction + gallery.length) % gallery.length)
  }

  return (
    <>
      <HomeIntro />
      <article className="project-view">
        <div className="project-view__atmosphere" aria-hidden="true" />

        <div className="project-view__container">
          <div className="project-view__topbar">
            {/* <Link href="/#work" className="project-view__back">
              <ArrowLeft size={16} />
              Back to Work
            </Link> */}
            <SceneArrow href="/#work" text="Back to Work" direction="left" />
            {/* <span className="project-view__eyebrow">
            {project.grouping === 'sketchbook' ? 'THE SKETCHBOOK' : 'SELECTED WORK'}
          </span> */}
          </div>

          <header className="project-view__header">
            <div className="project-view__header-content">
              <h1>{project.title}</h1>

              {project.role && <h2 className="project-view__role">{project.role}</h2>}

              {services.length > 0 && (
                <div className="project-view__services">
                  {services.map((service) => (
                    <ServiceIcon key={service.id} service={service} showLabel />
                  ))}
                </div>
              )}

              {project.projectURL && (
                // <h3 className="project-view__header-link">
                //   <a href={project.projectURL} target="_blank" rel="noopener noreferrer">
                //     Visit Project
                //     <ArrowUpRight size={17} aria-hidden="true" />
                //   </a>
                // </h3>
                <SceneArrow href={project.projectURL} text="Visit Site" external />
              )}

              {project.excerpt && <p className="project-view__excerpt">{project.excerpt}</p>}
            </div>
          </header>

          <nav className="project-view__features" aria-label="Project features">
            <button
              type="button"
              className={featureIndex === -1 ? 'is-active' : ''}
              onClick={() => selectFeature(-1)}
              aria-current={featureIndex === -1 ? 'true' : undefined}
            >
              Overview
            </button>

            {features.map((feature, index) => (
              <button
                type="button"
                key={feature.id ?? index}
                className={featureIndex === index ? 'is-active' : ''}
                onClick={() => selectFeature(index)}
                aria-current={featureIndex === index ? 'true' : undefined}
              >
                {feature.title}
              </button>
            ))}
          </nav>

          <div className="project-view__stage">
            <div className="project-view__visual">
              {!selectedFeature && (
                <>
                  {technologies.length > 0 && (
                    <div className="project-view__overview-technologies">
                      <h3>Built With</h3>

                      <div className="project-view__technologies">
                        {technologies.map((technology) => (
                          <TechnologyIcon key={technology.id} technology={technology} />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
              <div className="project-view__screen">
                {selectedMedia ? (
                  <ProjectMedia
                    key={`${featureIndex}-${mediaIndex}`}
                    item={selectedMedia}
                    poster={poster}
                  />
                ) : poster ? (
                  <img
                    src={poster}
                    alt={getMedia(project.heroImage)?.alt ?? project.title}
                    className="project-view__media-image"
                  />
                ) : (
                  <div className="project-view__media-empty">{project.title}</div>
                )}
              </div>

              {selectedMedia?.caption && (
                <p className="project-view__caption">{selectedMedia.caption}</p>
              )}

              {gallery.length > 1 && (
                <div className="project-view__gallery-controls">
                  <button type="button" onClick={() => changeMedia(-1)} aria-label="Previous media">
                    <ChevronLeft size={20} />
                  </button>

                  <div className="project-view__thumbnails">
                    {gallery.map((item, index) => {
                      const thumbnail =
                        getURL(item.thumbnail) ??
                        (item.type === 'image' ? getURL(item.asset) : null) ??
                        poster

                      return (
                        <button
                          type="button"
                          key={item.id ?? index}
                          className={index === mediaIndex ? 'is-active' : ''}
                          onClick={() => setMediaIndex(index)}
                          aria-label={`Show media ${index + 1}`}
                        >
                          {thumbnail ? <img src={thumbnail} alt="" /> : <span>{index + 1}</span>}
                        </button>
                      )
                    })}
                  </div>

                  <button type="button" onClick={() => changeMedia(1)} aria-label="Next media">
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>

            <aside className="project-view__details">
              <div className="project-view__details-heading">
                <h2>{selectedFeature?.title ?? 'Project Overview'}</h2>
              </div>

              {selectedFeature ? (
                <>
                  <div
                    className="project-view__details-tabs"
                    role="group"
                    aria-label="Feature information"
                  >
                    <button
                      type="button"
                      className={detailsTab === 'details' ? 'is-active' : ''}
                      onClick={() => setDetailsTab('details')}
                      aria-pressed={detailsTab === 'details'}
                    >
                      Details
                    </button>

                    <button
                      type="button"
                      className={detailsTab === 'highlights' ? 'is-active' : ''}
                      onClick={() => setDetailsTab('highlights')}
                      aria-pressed={detailsTab === 'highlights'}
                    >
                      Highlights
                    </button>
                  </div>

                  <div className="project-view__details-content">
                    {detailsTab === 'details' ? (
                      <p className="project-view__description">{selectedFeature.description}</p>
                    ) : (
                      <ul className="project-view__bullets">
                        {(selectedFeature.bullets ?? []).map((bullet, index) => (
                          <li key={bullet.id ?? index}>
                            <Check size={17} aria-hidden="true" />
                            <span>{bullet.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="project-view__details-tabs project-view__details-tabs--overview"
                    role="group"
                    aria-label="Project information"
                  >
                    {overviewTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        className={overviewTab === tab.id ? 'is-active' : ''}
                        onClick={() => setOverviewTab(tab.id)}
                        aria-pressed={overviewTab === tab.id}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="project-view__details-content">
                    {activeOverview?.content ? (
                      <div className="project-view__richtext">
                        <RichText data={activeOverview.content} />
                      </div>
                    ) : (
                      <p className="project-view__empty">More about this project coming soon.</p>
                    )}
                  </div>
                </>
              )}
            </aside>
          </div>
        </div>
      </article>
    </>
  )
}
