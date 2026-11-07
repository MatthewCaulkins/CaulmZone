import type { CollectionConfig } from 'payload'

export const Services: CollectionConfig = {
  slug: 'services',

  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'iconName', 'slug', 'category', 'description', 'sortOrder'],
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
      index: true,
    },
    {
      name: 'iconName',
      label: 'Icon',
      type: 'select',
      required: true,
      options: [
        { label: 'Book Open', value: 'book-open' },
        { label: 'Box', value: 'box' },
        { label: 'Chart', value: 'chart-no-axes-combined' },
        { label: 'Chart Line', value: 'chart-line' },
        { label: 'Code', value: 'code-2' },
        { label: 'Database', value: 'database' },
        { label: 'File Edit', value: 'file-pen-line' },
        { label: 'Gamepad', value: 'gamepad-2' },
        { label: 'Layers', value: 'layers' },
        { label: 'Pointer Click', value: 'mouse-pointer-click' },
        { label: 'Paintbrush', value: 'paintbrush' },
        { label: 'Palette', value: 'palette' },
        { label: 'Panels', value: 'panels-top-left' },
        { label: 'Presentation Board', value: 'presentation' },
        { label: 'Search', value: 'search' },
        { label: 'Shield Check', value: 'shield-check' },
        { label: 'Workflow', value: 'workflow' },
      ],
      admin: {
        components: {
          Cell: '/components/admin/ServiceIconCell#ServiceIconCell',
        },
      },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Development', value: 'development' },
        { label: 'Design', value: 'design' },
        { label: 'Creative', value: 'creative' },
        { label: 'Consulting', value: 'consulting' },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
