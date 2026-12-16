import type { ComponentType, ReactNode } from 'react'

export type EditorUiVariant = 'tiptap' | 'badnpm'

export const editorUiVariantLabels: Record<EditorUiVariant, string> = {
  tiptap: 'Tiptap',
  badnpm: 'Badnpm',
}

export type ToolbarGroupComponent = ComponentType<{ children: ReactNode }>
export type ToolbarControlComponent = ComponentType<{ uiVariant: EditorUiVariant }>

export type ToolbarItem = {
  name: string
  ToolbarControl: ToolbarControlComponent
}

export type EditorToolbarGroup = {
  Group: ToolbarGroupComponent
  controls: ToolbarItem[]
}
