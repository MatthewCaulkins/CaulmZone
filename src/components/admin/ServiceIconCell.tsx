'use client'

import type { DefaultCellComponentProps } from 'payload'

import { serviceIcons as icons } from '@/components/ui/ServiceIcon/serviceIcons'

export function ServiceIconCell({ cellData }: DefaultCellComponentProps) {
  const name = typeof cellData === 'string' ? cellData : ''
  const Icon = icons[name]

  if (!Icon) {
    return <span style={{ opacity: 0.5 }}>Missing</span>
  }

  return (
    <span
      title={name}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
      }}
    >
      <Icon size={22} strokeWidth={1.75} />
    </span>
  )
}
