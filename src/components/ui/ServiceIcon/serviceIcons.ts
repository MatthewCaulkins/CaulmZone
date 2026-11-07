import {
  BookOpen,
  Box,
  Brush,
  ChartLine,
  ChartNoAxesCombined,
  Code2,
  Database,
  FilePenLine,
  Gamepad2,
  Layers,
  MousePointerClick,
  Paintbrush,
  Palette,
  PanelsTopLeft,
  Presentation,
  Search,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

/**
 * Single source of truth for service icons.
 * Keys must match the `iconName` select options in src/collections/Services.ts.
 */
export const serviceIcons: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  box: Box,
  brush: Brush,
  'chart-line': ChartLine,
  'chart-no-axes-combined': ChartNoAxesCombined,
  'code-2': Code2,
  database: Database,
  'file-pen-line': FilePenLine,
  'gamepad-2': Gamepad2,
  layers: Layers,
  'mouse-pointer-click': MousePointerClick,
  paintbrush: Paintbrush,
  palette: Palette,
  'panels-top-left': PanelsTopLeft,
  presentation: Presentation,
  search: Search,
  'shield-check': ShieldCheck,
  workflow: Workflow,
}
