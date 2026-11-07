import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Experience } from './collections/Experience'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Services } from './collections/Services'
import { Technologies } from './collections/Technologies'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'

import { SiteSettings } from './globals/SiteSettings'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Experience, Media, Projects, Services, Technologies, Testimonials, Users],

  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Dev keeps auto-push; production applies committed migrations on boot.
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [
    // Media goes to S3 when S3_BUCKET is set (production); local disk otherwise.
    // Credentials come from the default AWS chain (EC2 instance role / AWS_PROFILE).
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      // Keep the plugin's `prefix`/`_objectKey` columns in the schema even when
      // disabled locally, so dev, migrations and production share one schema.
      alwaysInsertFields: true,
      collections: {
        media: { prefix: 'media' },
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        region: process.env.AWS_REGION || 'us-east-1',
      },
    }),
  ],
})
