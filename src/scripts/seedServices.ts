import 'dotenv/config'

import { getPayload } from 'payload'
import config from '@payload-config'

import type { Service } from '@/payload-types'

type ServiceSeed = Pick<Service, 'name' | 'slug' | 'category' | 'description' | 'iconName'>

const services: ServiceSeed[] = [
  {
    name: 'Web Development',
    iconName: 'code-2',
    slug: 'web-development',
    category: 'development',
    description: 'Custom websites, frontend development, and performant web experiences.',
  },
  {
    name: 'Web Design',
    iconName: 'palette',
    slug: 'web-design',
    category: 'design',
    description: 'Visual design, responsive interfaces, and user-centered experiences.',
  },
  {
    name: 'Application Development',
    iconName: 'panels-top-left',
    slug: 'application-development',
    category: 'development',
    description: 'Custom web applications, dashboards, and interactive tools.',
  },
  {
    name: 'CMS Architecture',
    iconName: 'book-open',
    slug: 'cms-architecture',
    category: 'development',
    description: 'Content modeling, editorial workflows, and custom content management systems.',
  },
  {
    name: 'Integrations & Automation',
    iconName: 'workflow',
    slug: 'integrations-automation',
    category: 'development',
    description: 'API integrations, data synchronization, and workflow automation.',
  },
  {
    name: 'Data Visualization',
    iconName: 'chart-no-axes-combined',
    slug: 'data-visualization',
    category: 'development',
    description: 'Interactive maps, dashboards, reporting, and data-driven interfaces.',
  },
  {
    name: 'Illustration & 2D Art',
    iconName: 'paintbrush',
    slug: 'illustration-2d',
    category: 'creative',
    description: 'Digital illustration, concept art, and visual storytelling.',
  },
  {
    name: '3D Modeling & Animation',
    iconName: 'box',
    slug: '3d-modeling-animation',
    category: 'creative',
    description: '3D models, environments, animation, and interactive visual experiences.',
  },
  {
    name: 'Game Development',
    iconName: 'gamepad-2',
    slug: 'game-development',
    category: 'creative',
    description: 'Gameplay systems, interactive prototypes, and game experiences.',
  },
  {
    name: 'Technical Consulting',
    iconName: 'presentation',
    slug: 'technical-consulting',
    category: 'consulting',
    description: 'Technical discovery, architecture, planning, and development guidance.',
  },
  {
    name: 'Search Engineering',
    iconName: 'search',
    slug: 'search-engineering',
    category: 'development',
    description: 'Site search, relevance tuning, faceted filtering, and content discoverability.',
  },
  {
    name: 'Analytics & Reporting',
    iconName: 'chart-line',
    slug: 'analytics-reporting',
    category: 'development',
    description: 'Analytics implementation, event tracking, and reporting dashboards.',
  },
  {
    name: 'UX Development',
    iconName: 'mouse-pointer-click',
    slug: 'ux-development',
    category: 'design',
    description: 'Accessible, responsive interfaces and interactions built from design to code.',
  },
  {
    name: 'Full-Stack Development',
    iconName: 'layers',
    slug: 'full-stack-development',
    category: 'development',
    description: 'End-to-end builds spanning frontend, backend, APIs, and deployment.',
  },
  {
    name: 'Editorial Workflow Design',
    iconName: 'file-pen-line',
    slug: 'editorial-workflow-design',
    category: 'consulting',
    description: 'Publishing workflows, roles, and review processes that fit how teams work.',
  },
  {
    name: 'Database Design',
    iconName: 'database',
    slug: 'database-design',
    category: 'development',
    description: 'Data modeling, schema design, migrations, and query performance.',
  },
  {
    name: 'Authentication & Access Control',
    iconName: 'shield-check',
    slug: 'authentication-access-control',
    category: 'development',
    description: 'Secure sign-in, user roles, permissions, and protected content.',
  },
]

async function main(): Promise<void> {
  const payload = await getPayload({ config })

  const summary = {
    created: 0,
    updated: 0,
    unchanged: 0,
  }

  try {
    for (const service of services) {
      // Match by slug, falling back to name (also unique) so entries created
      // in the admin under a different slug are adopted, not duplicated.
      const existing = await payload.find({
        collection: 'services',
        where: {
          or: [{ slug: { equals: service.slug } }, { name: { equals: service.name } }],
        },
        limit: 2,
        depth: 0,
        pagination: false,
      })

      const record =
        existing.docs.find((doc) => doc.slug === service.slug) ?? existing.docs[0]

      if (!record) {
        await payload.create({
          collection: 'services',
          data: service,
        })

        summary.created++
        console.log(`+ Created: ${service.name}`)
        continue
      }

      const changed =
        record.name !== service.name ||
        record.slug !== service.slug ||
        record.category !== service.category ||
        record.description !== service.description ||
        record.iconName !== service.iconName

      if (!changed) {
        summary.unchanged++
        console.log(`= Unchanged: ${service.name}`)
        continue
      }

      await payload.update({
        collection: 'services',
        id: record.id,
        data: {
          name: service.name,
          slug: service.slug,
          category: service.category,
          description: service.description,
          iconName: service.iconName,
        },
      })

      summary.updated++
      console.log(`~ Updated: ${service.name}`)
    }

    console.log('\nServices seed complete:')
    console.table(summary)
  } finally {
    await payload.db.destroy?.()
  }
}

main().catch((error) => {
  console.error('Services seed failed:', error)
  process.exitCode = 1
})
