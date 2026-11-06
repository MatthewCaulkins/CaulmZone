'use client'

import type { DefaultCellComponentProps } from 'payload'

import {
  BookOpen,
  Box,
  ChartNoAxesCombined,
  Code2,
  Gamepad2,
  Paintbrush,
  Palette,
  PanelsTopLeft,
  Presentation,
  Workflow,
} from 'lucide-react'

const icons = {
  'book-open': BookOpen,
  box: Box,
  palette: Palette,
  'chart-no-axes-combined': ChartNoAxesCombined,
  'code-2': Code2,
  'gamepad-2': Gamepad2,
  paintbrush: Paintbrush,
  'panels-top-left': PanelsTopLeft,
  presentation: Presentation,
  workflow: Workflow,
}

export function ServiceIconCell({ cellData }: DefaultCellComponentProps) {
  const name = typeof cellData === 'string' ? cellData : ''
  const Icon = icons[name as keyof typeof icons]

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
