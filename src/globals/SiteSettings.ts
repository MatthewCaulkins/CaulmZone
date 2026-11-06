import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',

  admin: {
    group: 'Settings',
  },

  fields: [
    {
      type: 'tabs',
      tabs: [
        // {
        //   label: 'Hero',
        //   fields: [
        //     {
        //       name: 'hero',
        //       type: 'group',
        //       fields: [
        //         {
        //           name: 'heading',
        //           type: 'text',
        //           required: true,
        //           defaultValue: 'Ideas take root here.',
        //         },
        //         {
        //           name: 'description',
        //           type: 'textarea',
        //           required: true,
        //           defaultValue: 'Independent development and creative technology.',
        //         },
        //         {
        //           name: 'primaryLabel',
        //           type: 'text',
        //           defaultValue: 'Explore My Work',
        //         },
        //         {
        //           name: 'secondaryLabel',
        //           type: 'text',
        //           defaultValue: 'Get in Touch',
        //         },
        //       ],
        //     },
        //   ],
        // },
        {
          label: 'Contact',
          fields: [
            {
              name: 'email',
              type: 'email',
            },
          ],
        },
        {
          label: 'Social',
          fields: [
            {
              name: 'socials',
              type: 'group',
              fields: [
                {
                  name: 'github',
                  type: 'text',
                  label: 'GitHub URL',
                },
                {
                  name: 'linkedin',
                  type: 'text',
                  label: 'LinkedIn URL',
                },
                {
                  name: 'upwork',
                  type: 'text',
                  label: 'Upwork URL',
                },
                {
                  name: 'legerdemain',
                  type: 'text',
                  label: 'Legerdemain URL',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
