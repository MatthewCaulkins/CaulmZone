import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

import { ProjectView } from '@/components/ProjectView/ProjectView'

// Content comes from Payload at request time (no DB needed at build).
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
}

async function getProject(slug: string) {
  const payload = await getPayload({
    config: configPromise,
  })

  const result = await payload.find({
    collection: 'projects',
    where: {
      slug: { equals: slug },
    },
    depth: 2,
    limit: 1,
    draft: false,
  })

  return result.docs[0] ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProject(slug)

  return {
    title: project ? `${project.title} | Caulm` : 'Project Not Found | Caulm',
    description: project?.excerpt ?? undefined,
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = await getProject(slug)

  if (!project) {
    notFound()
  }

  return <ProjectView project={project} />
}
