import 'dotenv/config'

import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

type Category =
  | 'language'
  | 'framework'
  | 'cms'
  | 'database'
  | 'infrastructure'
  | 'tool'
  | 'integration'
  | 'creative'

type Seed = {
  name: string
  slug: string
  category: Category
  icon?: string
}

const technologies: Seed[] = [
  // Languages & styling
  { name: 'JavaScript', slug: 'javascript', category: 'language', icon: 'javascript' },
  { name: 'TypeScript', slug: 'typescript', category: 'language', icon: 'typescript' },
  { name: 'PHP', slug: 'php', category: 'language', icon: 'php' },
  { name: 'HTML', slug: 'html', category: 'language', icon: 'html5' },
  { name: 'CSS', slug: 'css', category: 'language', icon: 'css' },
  { name: 'SCSS', slug: 'scss', category: 'language', icon: 'sass' },
  { name: 'SQL', slug: 'sql', category: 'language' },

  // Frameworks & libraries
  { name: 'React', slug: 'react', category: 'framework', icon: 'react' },
  { name: 'Next.js', slug: 'nextjs', category: 'framework', icon: 'nextdotjs' },
  { name: 'Node.js', slug: 'nodejs', category: 'framework', icon: 'nodedotjs' },
  { name: 'Three.js', slug: 'threejs', category: 'framework', icon: 'threedotjs' },
  { name: 'Bricks Builder', slug: 'bricks-builder', category: 'framework' },
  { name: 'Timber / Twig', slug: 'timber-twig', category: 'framework', icon: 'twig' },

  // CMS & platforms
  { name: 'WordPress', slug: 'wordpress', category: 'cms', icon: 'wordpress' },
  { name: 'Payload CMS', slug: 'payload-cms', category: 'cms', icon: 'payloadcms' },
  { name: 'WooCommerce', slug: 'woocommerce', category: 'cms', icon: 'woocommerce' },
  { name: 'Advanced Custom Fields', slug: 'advanced-custom-fields', category: 'cms', icon: 'acf' },
  { name: 'SearchWP', slug: 'searchwp', category: 'cms' },

  // Databases
  { name: 'PostgreSQL', slug: 'postgresql', category: 'database', icon: 'postgresql' },
  { name: 'MySQL', slug: 'mysql', category: 'database', icon: 'mysql' },
  { name: 'DynamoDB', slug: 'dynamodb', category: 'database', icon: 'amazondynamodb' },

  // Cloud & infrastructure
  { name: 'AWS', slug: 'aws', category: 'infrastructure', icon: 'amazonwebservices' },
  { name: 'Docker', slug: 'docker', category: 'infrastructure', icon: 'docker' },
  { name: 'WP Engine', slug: 'wp-engine', category: 'infrastructure', icon: 'wpengine' },
  { name: 'Cloudflare', slug: 'cloudflare', category: 'infrastructure', icon: 'cloudflare' },
  { name: 'Linux', slug: 'linux', category: 'infrastructure', icon: 'linux' },

  // Tools
  { name: 'Git', slug: 'git', category: 'tool', icon: 'git' },
  { name: 'GitHub', slug: 'github', category: 'tool', icon: 'github' },
  { name: 'Vite', slug: 'vite', category: 'tool', icon: 'vite' },

  // APIs & integrations
  { name: 'REST APIs', slug: 'rest-apis', category: 'integration' },
  {
    name: 'Google Maps Platform',
    slug: 'google-maps-platform',
    category: 'integration',
    icon: 'googlemaps',
  },
  // Slug stays 'ga4' so the existing record (and its icon) is renamed, not duplicated.
  {
    name: 'Google Analytics 4',
    slug: 'ga4',
    category: 'integration',
    icon: 'googleanalytics',
  },
  {
    name: 'Google Tag Manager',
    slug: 'google-tag-manager',
    category: 'integration',
    icon: 'googletagmanager',
  },
  { name: 'Looker Studio', slug: 'looker-studio', category: 'integration', icon: 'looker' },

  // Creative software
  { name: 'Adobe Photoshop', slug: 'photoshop', category: 'creative', icon: 'adobephotoshop' },
  {
    name: 'Adobe Illustrator',
    slug: 'illustrator',
    category: 'creative',
    icon: 'adobeillustrator',
  },
  { name: 'Blender', slug: 'blender', category: 'creative', icon: 'blender' },
  { name: 'Clip Studio Paint', slug: 'clip-studio-paint', category: 'creative' },
  {
    name: 'Adobe After Effects',
    slug: 'after-effects',
    category: 'creative',
    icon: 'adobeaftereffects',
  },
  {
    name: 'Adobe Premiere Pro',
    slug: 'premiere-pro',
    category: 'creative',
    icon: 'adobepremierepro',
  },
  { name: 'Figma', slug: 'figma', category: 'creative', icon: 'figma' },
]

const ICON_VERSION = '15.16.0'

async function downloadIcon(iconSlug: string): Promise<Buffer | null> {
  const url = `https://cdn.jsdelivr.net/npm/simple-icons@${ICON_VERSION}` + `/icons/${iconSlug}.svg`

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) {
      console.warn(`  Icon unavailable: ${iconSlug} (${response.status})`)
      return null
    }

    const svg = await response.text()

    if (!svg.trimStart().startsWith('<svg')) {
      console.warn(`  Invalid SVG response: ${iconSlug}`)
      return null
    }

    return Buffer.from(svg, 'utf8')
  } catch (error) {
    console.warn(`  Could not download ${iconSlug}:`, error)
    return null
  }
}

async function getOrCreateIcon(payload: Payload, technology: Seed): Promise<number | undefined> {
  if (!technology.icon) return undefined

  const filename = `technology-${technology.slug}.svg`

  // Reuse existing Media entries rather than uploading duplicates.
  const existing = await payload.find({
    collection: 'media',
    where: {
      filename: { equals: filename },
    },
    limit: 1,
    depth: 0,
  })

  if (existing.docs[0]) {
    return existing.docs[0].id
  }

  const buffer = await downloadIcon(technology.icon)

  if (!buffer) return undefined

  const media = await payload.create({
    collection: 'media',
    data: {
      alt: `${technology.name} logo`,
    },
    file: {
      data: buffer,
      mimetype: 'image/svg+xml',
      name: filename,
      size: buffer.length,
    },
  })

  console.log(`  Uploaded icon: ${filename}`)

  return media.id
}

async function seedTechnologies(payload: Payload): Promise<void> {
  const summary = {
    created: 0,
    updated: 0,
    unchanged: 0,
    iconsAttached: 0,
    iconsMissing: 0,
    failed: 0,
  }

  for (const technology of technologies) {
    try {
      // Match by slug, falling back to name (also unique) so entries created
      // in the admin under a different slug are adopted, not duplicated.
      const existing = await payload.find({
        collection: 'technologies',
        where: {
          or: [{ slug: { equals: technology.slug } }, { name: { equals: technology.name } }],
        },
        limit: 2,
        depth: 0,
      })

      const record =
        existing.docs.find((doc) => doc.slug === technology.slug) ?? existing.docs[0]

      // Preserve any icon manually assigned in the admin.
      const hasIcon = Boolean(record?.icon)

      const iconId = hasIcon ? undefined : await getOrCreateIcon(payload, technology)

      const data = {
        name: technology.name,
        slug: technology.slug,
        category: technology.category,
        ...(iconId !== undefined ? { icon: iconId } : {}),
      }

      if (!record) {
        await payload.create({
          collection: 'technologies',
          data,
        })

        summary.created++
        console.log(`+ ${technology.name}`)
      } else {
        const changed =
          record.name !== data.name ||
          record.slug !== data.slug ||
          record.category !== data.category ||
          (iconId !== undefined && !hasIcon)

        if (changed) {
          await payload.update({
            collection: 'technologies',
            id: record.id,
            data,
          })

          summary.updated++
          console.log(`~ ${technology.name}`)
        } else {
          summary.unchanged++
          console.log(`= ${technology.name}`)
        }
      }

      if (iconId !== undefined) {
        summary.iconsAttached++
      } else if (!hasIcon) {
        summary.iconsMissing++
      }
    } catch (error) {
      summary.failed++
      console.error(`! Failed: ${technology.name}`, error)
    }
  }

  console.log('\nTechnology seed summary:')
  console.table(summary)

  if (summary.failed > 0) {
    throw new Error(`${summary.failed} technologies failed to seed`)
  }
}

async function main(): Promise<void> {
  const payload = await getPayload({ config })

  try {
    await seedTechnologies(payload)
  } finally {
    await payload.db.destroy?.()
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  // Lingering HTTP keep-alive sockets from icon downloads can hold the event
  // loop open after the DB pool is closed, so exit explicitly.
  .finally(() => process.exit())
