import configPromise from '@payload-config'
import { getPayload } from 'payload'
import Link from 'next/link'
import type { Media } from '@/payload-types'

import { SceneArrow } from '@/components/SceneArrow/SceneArrow'
import { StargazeContent } from '@/components/StargazeContent/StargazeContent'
import { HomeIntro } from '@/components/HomeIntro/HomeIntro'
import { ParallaxScene } from '@/components/ParallaxScene/ParallaxScene'
import { WorkCarousel } from '@/components/WorkCarousel/WorkCarousel'
import { PortfolioShowcase } from '@/components/PortfolioShowcase/PortfolioShowcase'
import { ExperienceConstellation } from '@/components/ExperienceConstellation/ExperienceConstellation'
import { ContactForm } from '@/components/ContactForm/ContactForm'
import { Footer } from '@/components/Footer/Footer'

// Content comes from Payload at request time (no DB needed at build).
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({
    config: configPromise,
  })

  const [projects, experiences] = await Promise.all([
    payload.find({
      collection: 'projects',
      where: {
        and: [{ grouping: { equals: 'work' } }, { _status: { equals: 'published' } }],
      },
      sort: 'sortOrder',
      depth: 2,
      limit: 12,
    }),

    payload.find({
      collection: 'experience',
      where: {
        visible: {
          equals: true,
        },
      },
      sort: 'sortOrder',
      depth: 2,
      pagination: false,
    }),
  ])

  return (
    <>
      <div className="home-page">
        <HomeIntro />
        <ParallaxScene />

        <StargazeContent>
          {/* <section className="home-page__sky"></section> */}

          <section id="work" className="home-page__work">
            <div className="container scene-floating-content">
              <PortfolioShowcase
                projects={
                  <WorkCarousel>
                    {projects.docs.map((project) => {
                      const hero =
                        project.heroImage && typeof project.heroImage === 'object'
                          ? (project.heroImage as Media)
                          : null

                      return (
                        <Link
                          key={project.id}
                          href={`/work/${project.slug}`}
                          className="work-projects__card"
                        >
                          {hero?.url && <img src={hero.url} alt={hero.alt ?? project.title} />}

                          <div className="work-projects__content">
                            <span className="eyebrow">{project.client ?? 'Caulm Original'}</span>

                            <h3>{project.title}</h3>
                            <p>{project.excerpt}</p>

                            <SceneArrow
                              decorative
                              text="Explore Project"
                              className="work-projects__action"
                            />
                          </div>
                        </Link>
                      )
                    })}
                  </WorkCarousel>
                }
                experience={<ExperienceConstellation experiences={experiences.docs} />}
              />
            </div>
          </section>

          {/* <section id="sketchbook" className="page__sketchbook">
            <div className="container scene-floating-content">{/* Sketchbook * /}</div>
          </section>

          <section id="experience" className="home-page__experience">
            <div className="container scene-floating-content">{/* Experience * /}</div>
          </section> */}

          <section id="contact" className="home-page__contact">
            <ContactForm />
          </section>
        </StargazeContent>
      </div>
      <Footer />
    </>
  )
}
