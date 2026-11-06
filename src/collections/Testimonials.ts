import type { CollectionConfig } from 'payload'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',

  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'company', 'updatedAt'],
  },

  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'text',
    },
    {
      name: 'company',
      type: 'text',
    },
    {
      name: 'sourceURL',
      type: 'text',
    },
    {
      name: 'contactEmail',
      type: 'email',
      access: {
        read: ({ req }) => Boolean(req.user),
      },
    },
    {
      name: 'permissionToPublish',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
