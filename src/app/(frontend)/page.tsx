import configPromise from '@payload-config'
import { getPayload } from 'payload'
import Link from 'next/link'
import type { Media } from '@/payload-types'

// import { Hero } from '@/components/hero/Hero/Hero'
import { HomeIntro } from '@/components/HomeIntro/HomeIntro'
import { ParallaxScene } from '@/components/ParallaxScene/ParallaxScene'
import { WorkCarousel } from '@/components/WorkCarousel/WorkCarousel'

export default async function HomePage() {
  const payload = await getPayload({
    config: configPromise,
  })

  const projects = await payload.find({
    collection: 'projects',
    where: {
      and: [{ grouping: { equals: 'work' } }, { _status: { equals: 'published' } }],
    },
    sort: 'sortOrder',
    depth: 2,
    limit: 12,
  })

  return (
    <>
      {/* <Hero content={settings.hero} />

      <section id="work" className="home-section home-section--work">
        <div className="container">
          <div className="work-projects"> */}
      <div className="home-page">
        <HomeIntro />
        <ParallaxScene />

        <div className="home-page__content">
          <section className="home-page__sky"></section>

          <section id="work" className="home-page__work">
            <div className="container scene-floating-content">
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

                        <span className="work-projects__action">Explore Project →</span>
                      </div>
                    </Link>
                  )
                })}
              </WorkCarousel>
            </div>
          </section>

          <section id="sketchbook" className="page__sketchbook">
            <div className="container scene-floating-content">{/* Sketchbook */}</div>
          </section>

          <section id="experience" className="home-page__experience">
            <div className="container scene-floating-content">{/* Experience */}</div>
          </section>

          <section id="contact" className="home-page__contact">
            <div className="container scene-floating-content">{/* Contact */}</div>
          </section>
        </div>
      </div>
      {/* </div>
      </section> */}
      {/* 
      <section id="approach" className="home-section home-section--approach">
        <div className="container">
          <div className="section-placeholder">Approach / capabilities</div>
        </div>
      </section>

      <section id="experience" className="home-section home-section--experience">
        <div className="container">
          <div className="section-placeholder">Experience timeline</div>
        </div>
      </section>

      <section id="art" className="home-section home-section--art">
        <div className="container">
          <div className="section-placeholder">Art / 3D / experiments</div>
        </div>
      </section>

      <section id="contact" className="home-section home-section--contact">
        <div className="container"></div>
      </section> */}
    </>
  )
}
