import { createContext, useContext } from 'react'
import type { EditorUiVariant } from '@workspace/tiptap-editor/toolbar/types'

export type ToolbarConfig = {
  uiVariant: EditorUiVariant
  showText: boolean
  showShortcut: boolean
  hideWhenUnavailable: boolean
  autoOpenOnLinkActive: boolean
}

export const defaultToolbarConfig: ToolbarConfig = {
  uiVariant: 'tiptap',
  showText: false,
  showShortcut: false,
  hideWhenUnavailable: false,
  autoOpenOnLinkActive: false,
}

export type ToolbarBooleanOption = Exclude<keyof ToolbarConfig, 'uiVariant'>

type ToolbarConfigContextValue = {
  config: ToolbarConfig
  setOption: (option: ToolbarBooleanOption, value: boolean) => void
  setUiVariant: (variant: EditorUiVariant) => void
  resetConfig: () => void
}

export const ToolbarConfigContext = createContext<ToolbarConfigContextValue | null>(null)

export function useToolbarConfig() {
  return useContext(ToolbarConfigContext)?.config ?? defaultToolbarConfig
}
