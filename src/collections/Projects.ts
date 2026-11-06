import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'grouping', 'featured', 'updatedAt'],
  },

  versions: {
    drafts: true,
  },

  fields: [
    // Identity
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'client',
      type: 'text',
    },
    {
      name: 'role',
      type: 'text',
      admin: {
        description: 'Your role or responsibility on the project.',
      },
    },

    // Portfolio organization
    {
      type: 'row',
      fields: [
        {
          name: 'grouping',
          type: 'select',
          required: true,
          defaultValue: 'work',
          options: [
            { label: 'Client Work', value: 'work' },
            { label: 'Sketchbook', value: 'sketchbook' },
            { label: 'Personal Projects', value: 'personal' },
          ],
        },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'sortOrder',
          type: 'number',
          defaultValue: 0,
        },
      ],
    },

    // Project-level introduction
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Short project summary for cards and the case-study introduction.',
      },
    },
    {
      name: 'heroImage',
      type: 'upload',
      relationTo: 'media',
    },

    // Dates
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
        },
        {
          name: 'endDate',
          type: 'date',
        },
        {
          name: 'ongoing',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },

    // Reusable classifications
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
    },
    {
      name: 'technologies',
      type: 'relationship',
      relationTo: 'technologies',
      hasMany: true,
    },

    // Project-wide narrative
    {
      type: 'collapsible',
      label: 'Project Overview',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'overview',
          type: 'richText',
        },
        {
          name: 'challenge',
          type: 'richText',
        },
        {
          name: 'solution',
          type: 'richText',
        },
        {
          name: 'results',
          type: 'richText',
        },
      ],
    },

    // Feature tabs
    {
      name: 'features',
      type: 'array',
      labels: {
        singular: 'Feature',
        plural: 'Features',
      },
      admin: {
        initCollapsed: true,
        description: 'Each feature becomes a tab in the project view.',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          admin: {
            description: 'Introduction displayed when this feature is selected.',
          },
        },
        {
          name: 'bullets',
          type: 'array',
          labels: {
            singular: 'Accomplishment',
            plural: 'Accomplishments',
          },
          fields: [
            {
              name: 'text',
              type: 'textarea',
              required: true,
            },
          ],
        },
        {
          name: 'gallery',
          type: 'array',
          labels: {
            singular: 'Media Item',
            plural: 'Media Items',
          },
          fields: [
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'image',
              options: [
                { label: 'Image', value: 'image' },
                { label: 'Video', value: 'video' },
                { label: '3D Model', value: 'model' },
              ],
            },
            {
              name: 'asset',
              type: 'upload',
              relationTo: 'media',
              required: true,
            },
            {
              name: 'thumbnail',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Optional preview for videos and 3D models.',
              },
            },
            {
              name: 'caption',
              type: 'text',
              admin: {
                description: 'Short visible caption for this media item.',
              },
            },
          ],
        },
      ],
    },

    // Supporting material
    {
      name: 'testimonial',
      type: 'relationship',
      relationTo: 'testimonials',
    },
    {
      name: 'projectURL',
      type: 'text',
    },
    {
      name: 'repositoryURL',
      type: 'text',
    },
  ],
}
