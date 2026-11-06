// src/collections/Technologies.ts
import type { CollectionConfig } from 'payload'

export const Technologies: CollectionConfig = {
  slug: 'technologies',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['icon', 'name', 'category', 'sortOrder'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Language',
          value: 'language',
        },
        {
          label: 'Framework',
          value: 'framework',
        },
        {
          label: 'CMS',
          value: 'cms',
        },
        {
          label: 'Database',
          value: 'database',
        },
        {
          label: 'Cloud & Infrastructure',
          value: 'infrastructure',
        },
        {
          label: 'Tool',
          value: 'tool',
        },
        {
          label: 'API & Integration',
          value: 'integration',
        },
        {
          label: 'Creative Software',
          value: 'creative',
        },
      ],
    },
    {
      name: 'icon',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'websiteURL',
      type: 'text',
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
