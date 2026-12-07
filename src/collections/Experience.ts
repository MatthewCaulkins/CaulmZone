import type { CollectionConfig } from 'payload'
import type { Experience as ExperienceDocument } from '@/payload-types'

export const Experience: CollectionConfig = {
  slug: 'experience',

  admin: {
    useAsTitle: 'organization',
    defaultColumns: ['organization', 'role', 'startDate', 'endDate'],
  },

  fields: [
    {
      name: 'experienceType',
      type: 'select',
      required: true,
      defaultValue: 'placement',
      options: [
        { label: 'Professional', value: 'placement' },
        { label: 'Education', value: 'education' },
      ],
    },
    {
      name: 'organization',
      type: 'text',
      required: true,
      admin: {
        description: 'Organization name or a collective heading for education.',
      },
    },
    {
      name: 'role',
      type: 'text',
      required: true,
      admin: {
        description: 'Professional role or academic card heading.',
      },
    },
    {
      type: 'row',
      admin: {
        condition: (data) => data.experienceType !== 'education',
      },
      fields: [
        {
          name: 'startDate',
          type: 'date',
          validate: (value, { data }) => {
            const experience = data as Partial<ExperienceDocument>
            if (experience.experienceType === 'education') {
              return true
            }

            return !!value || 'A start date is required.'
          },
        },
        {
          name: 'endDate',
          type: 'date',
          admin: {
            condition: (data) => !data.current,
          },
        },
      ],
    },
    {
      name: 'current',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        condition: (data) => data.experienceType !== 'education',
      },
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'url',
      type: 'text',
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'employmentType',
      type: 'select',
      admin: {
        condition: (data) => data.experienceType !== 'education',
      },
      options: [
        { label: 'Full-time', value: 'full-time' },
        { label: 'Contract', value: 'contract' },
        { label: 'Freelance', value: 'freelance' },
        { label: 'Founder', value: 'founder' },
      ],
    },
    {
      name: 'education',
      type: 'array',
      labels: {
        singular: 'Education Record',
        plural: 'Education Records',
      },
      admin: {
        condition: (data) => data.experienceType === 'education',
        initCollapsed: true,
      },
      fields: [
        {
          name: 'institution',
          type: 'text',
          required: true,
        },
        {
          name: 'degree',
          type: 'text',
          required: true,
        },
        {
          name: 'concentration',
          type: 'text',
        },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'url',
          type: 'text',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'startYear',
              type: 'number',
              min: 1900,
            },
            {
              name: 'endYear',
              type: 'number',
              min: 1900,
            },
            {
              name: 'showYears',
              type: 'checkbox',
              defaultValue: false,
            },
          ],
        },
        {
          name: 'distinctions',
          type: 'array',
          labels: {
            singular: 'Distinction',
            plural: 'Certificates, Honors & Distinctions',
          },
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
    },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        {
          name: 'highlight',
          type: 'text',
          required: true,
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
    {
      name: 'relatedProjects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: false,
    },

    // Stargazer Constellation
    {
      name: 'stargazer',
      type: 'group',
      label: 'Stargazer',
      admin: {
        description: 'Constellation configuration for the Stargazer scene.',
      },
      fields: [
        {
          name: 'constellationName',
          type: 'text',
          admin: {
            description: 'Short display name. Falls back to organization.',
          },
        },

        {
          name: 'color',
          type: 'text',
          label: 'Constellation Color',
          admin: {
            description:
              'Hex color used when this constellation is selected. Leave empty to use the active theme.',
            placeholder: '#8ce8ff',
          },
          validate: (value: any) => {
            if (!value) return true

            return (
              /^#[0-9a-fA-F]{6}$/.test(value) || 'Enter a six-digit hex color, such as #8ce8ff.'
            )
          },
        },
        // Position within the experience sky
        {
          type: 'row',
          fields: [
            {
              name: 'x',
              label: 'Desktop X (%)',
              type: 'number',
              min: 0,
              max: 100,
              defaultValue: 50,
            },
            {
              name: 'y',
              label: 'Desktop Y (%)',
              type: 'number',
              min: 0,
              max: 100,
              defaultValue: 50,
            },
            {
              name: 'size',
              label: 'Desktop Width (%)',
              type: 'number',
              min: 5,
              max: 100,
              defaultValue: 25,
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'mobileX',
              label: 'Mobile X (%)',
              type: 'number',
              min: 0,
              max: 100,
            },
            {
              name: 'mobileY',
              label: 'Mobile Y (%)',
              type: 'number',
              min: 0,
              max: 100,
            },
            {
              name: 'mobileSize',
              label: 'Mobile Width (%)',
              type: 'number',
              min: 5,
              max: 100,
            },
          ],
        },

        {
          name: 'card',
          type: 'group',
          label: 'Experience Card Layout',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'x',
                  type: 'number',
                  defaultValue: 50,
                  min: 0,
                  max: 100,
                },
                {
                  name: 'y',
                  type: 'number',
                  defaultValue: 65,
                  min: 0,
                  max: 100,
                },
                {
                  name: 'width',
                  type: 'number',
                  defaultValue: 40,
                  min: 20,
                  max: 100,
                },
              ],
            },
            {
              name: 'alignment',
              type: 'select',
              defaultValue: 'center',
              options: [
                { label: 'Left', value: 'left' },
                { label: 'Center', value: 'center' },
                { label: 'Right', value: 'right' },
              ],
            },
          ],
        },

        // Position of the label within the constellation
        {
          type: 'row',
          fields: [
            {
              name: 'titleX',
              label: 'Title X (%)',
              type: 'number',
              min: 0,
              max: 100,
              defaultValue: 50,
            },
            {
              name: 'titleY',
              label: 'Title Y (%)',
              type: 'number',
              min: 0,
              max: 100,
              defaultValue: 90,
            },
          ],
        },

        {
          type: 'row',
          fields: [
            {
              name: 'mobileTitleX',
              label: 'Mobile Title X (%)',
              type: 'number',
              min: 0,
              max: 100,
              admin: { description: 'Leave blank to use Title X.' },
            },
            {
              name: 'mobileTitleY',
              label: 'Mobile Title Y (%)',
              type: 'number',
              min: 0,
              max: 100,
              admin: { description: 'Leave blank to use Title Y.' },
            },
          ],
        },

        // Illustration revealed when selected
        {
          name: 'artwork',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Transparent SVG or PNG illustration. Use a square artboard.',
          },
        },

        // Individual constellation stars
        {
          name: 'stars',
          type: 'array',
          labels: {
            singular: 'Star',
            plural: 'Stars',
          },
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'key',
              type: 'text',
              required: true,
              admin: {
                description: 'Unique identifier within this constellation.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'x',
                  type: 'number',
                  min: 0,
                  max: 100,
                  required: true,
                },
                {
                  name: 'y',
                  type: 'number',
                  min: 0,
                  max: 100,
                  required: true,
                },
                {
                  name: 'size',
                  type: 'number',
                  min: 0.25,
                  max: 3,
                  defaultValue: 1,
                  admin: {
                    step: 0.1,
                  },
                },
              ],
            },
          ],
        },

        // Connections between stars
        {
          name: 'connections',
          type: 'array',
          labels: {
            singular: 'Connection',
            plural: 'Connections',
          },
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'from',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'to',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
